import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Duration, RemovalPolicy, Stack, StackProps, CfnOutput } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { Bucket, BucketEncryption, BlockPublicAccess } from 'aws-cdk-lib/aws-s3';
import { HttpApi, CorsHttpMethod } from 'aws-cdk-lib/aws-apigatewayv2';
import { HttpLambdaIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import { Runtime } from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import { UserPool, AccountRecovery, Mfa, UserPoolClient, OAuthScope } from 'aws-cdk-lib/aws-cognito';
import { Table, AttributeType, BillingMode } from 'aws-cdk-lib/aws-dynamodb';
import { Secret } from 'aws-cdk-lib/aws-secretsmanager';

export class AppStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    // Storage buckets
    const uploadsBucket = new Bucket(this, 'UploadsBucket', {
      encryption: BucketEncryption.S3_MANAGED,
      blockPublicAccess: BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
      versioned: true,
      removalPolicy: RemovalPolicy.RETAIN,
      autoDeleteObjects: false,
    });

    const templatesBucket = new Bucket(this, 'TemplatesBucket', {
      encryption: BucketEncryption.S3_MANAGED,
      blockPublicAccess: BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
      versioned: true,
      removalPolicy: RemovalPolicy.RETAIN,
      autoDeleteObjects: false,
    });

    const subscriptionsBucket = new Bucket(this, 'SubscriptionsBucket', {
      encryption: BucketEncryption.S3_MANAGED,
      blockPublicAccess: BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
      versioned: true,
      removalPolicy: RemovalPolicy.RETAIN,
      autoDeleteObjects: false,
    });

    // DynamoDB table for KV store (replacing Supabase kv_store table)
    const kvTable = new Table(this, 'KVStore', {
      partitionKey: { name: 'key', type: AttributeType.STRING },
      billingMode: BillingMode.PAY_PER_REQUEST,
      pointInTimeRecovery: true,
      removalPolicy: RemovalPolicy.RETAIN,
    });

    // AWS Secrets Manager for Dropbox Sign credentials (best practice)
    const dropboxSignSecret = new Secret(this, 'DropboxSignCredentials', {
      secretName: 'netz-investor-portal/dropbox-sign',
      description: 'Dropbox Sign API credentials (API Key, Client ID, Account ID)',
      generateSecretString: {
        secretStringTemplate: JSON.stringify({
          apiKey: 'REPLACE_WITH_YOUR_API_KEY',
          clientId: 'REPLACE_WITH_YOUR_CLIENT_ID',
          accountId: 'REPLACE_WITH_YOUR_ACCOUNT_ID',
        }),
        generateStringKey: 'placeholder',
      },
    });

    // Cognito User Pool (basic setup)
    const userPool = new UserPool(this, 'UserPool', {
      selfSignUpEnabled: true,
      signInAliases: { email: true },
      passwordPolicy: { minLength: 8, requireLowercase: true, requireUppercase: true, requireDigits: true },
      mfa: Mfa.OFF,
      accountRecovery: AccountRecovery.EMAIL_ONLY,
    });

    const userPoolClient = new UserPoolClient(this, 'UserPoolClient', {
      userPool,
      generateSecret: false,
      authFlows: { userPassword: true, userSrp: true },
      oAuth: {
        scopes: [OAuthScope.OPENID, OAuthScope.EMAIL, OAuthScope.PROFILE],
      },
    });

    // Lambda function (Node.js 20) bundling backend/handler.ts
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const handler = new NodejsFunction(this, 'ApiHandler', {
      entry: path.resolve(__dirname, '../../../backend/handler.ts'),
      runtime: Runtime.NODEJS_20_X,
      memorySize: 1024,
      timeout: Duration.seconds(20),
      environment: {
        UPLOADS_BUCKET_NAME: uploadsBucket.bucketName,
        TEMPLATES_BUCKET_NAME: templatesBucket.bucketName,
        SUBSCRIPTIONS_BUCKET_NAME: subscriptionsBucket.bucketName,
        KV_TABLE_NAME: kvTable.tableName,
        USER_POOL_ID: userPool.userPoolId,
        AWS_NODEJS_CONNECTION_REUSE_ENABLED: '1',
        AUTH_OPTIONAL: 'true',
        DROPBOX_SIGN_SECRET_ARN: dropboxSignSecret.secretArn,
      },
    });

    uploadsBucket.grantWrite(handler);
    uploadsBucket.grantRead(handler);
    templatesBucket.grantRead(handler);
    templatesBucket.grantWrite(handler);
    subscriptionsBucket.grantRead(handler);
    subscriptionsBucket.grantWrite(handler);
    kvTable.grantReadWriteData(handler);
    dropboxSignSecret.grantRead(handler);

    // API Gateway HTTP API
    const httpApi = new HttpApi(this, 'HttpApi', {
      corsPreflight: {
        allowHeaders: ['authorization', 'content-type'],
        allowMethods: [
          CorsHttpMethod.GET,
          CorsHttpMethod.POST,
          CorsHttpMethod.PUT,
          CorsHttpMethod.PATCH,
          CorsHttpMethod.DELETE,
          CorsHttpMethod.OPTIONS,
        ],
        allowOrigins: ['*'], // TODO: restrict to your frontend domain in prod
      },
    });

    httpApi.addRoutes({
      path: '/{proxy+}',
      methods: [
        'GET',
        'POST',
        'PUT',
        'PATCH',
        'DELETE',
        'OPTIONS',
      ] as any,
      integration: new HttpLambdaIntegration('DefaultIntegration', handler),
    });

    new CfnOutput(this, 'ApiUrl', { value: httpApi.apiEndpoint });
    new CfnOutput(this, 'UploadsBucketName', { value: uploadsBucket.bucketName });
    new CfnOutput(this, 'TemplatesBucketName', { value: templatesBucket.bucketName });
    new CfnOutput(this, 'SubscriptionsBucketName', { value: subscriptionsBucket.bucketName });
    new CfnOutput(this, 'KVTableName', { value: kvTable.tableName });
    new CfnOutput(this, 'UserPoolId', { value: userPool.userPoolId });
    new CfnOutput(this, 'UserPoolClientId', { value: userPoolClient.userPoolClientId });
    new CfnOutput(this, 'DropboxSignSecretArn', { 
      value: dropboxSignSecret.secretArn,
      description: 'ARN of the Dropbox Sign credentials in Secrets Manager',
    });
  }
}
