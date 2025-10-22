import 'source-map-support/register.js';
import { App } from 'aws-cdk-lib';
import { AppStack } from '../lib/app-stack.js';

const app = new App();

new AppStack(app, 'NetzInvestorPortalStack', {
  /* Optionally pass env here if you want to pin to an account/region */
  /* env: { account: process.env.CDK_DEFAULT_ACCOUNT, region: process.env.CDK_DEFAULT_REGION } */
});

