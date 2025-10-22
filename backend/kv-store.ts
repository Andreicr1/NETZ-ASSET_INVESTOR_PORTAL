/**
 * Key-Value store backed by DynamoDB
 * Replaces Supabase kv_store table
 */

import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, DeleteCommand, BatchGetCommand } from '@aws-sdk/lib-dynamodb';

const client = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.KV_TABLE_NAME!;

/**
 * Set a key-value pair
 */
export async function set(key: string, value: any): Promise<void> {
  await docClient.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: {
        key,
        value,
        updatedAt: new Date().toISOString(),
      },
    })
  );
}

/**
 * Get a value by key
 */
export async function get(key: string): Promise<any> {
  const result = await docClient.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { key },
    })
  );
  return result.Item?.value;
}

/**
 * Delete a key
 */
export async function del(key: string): Promise<void> {
  await docClient.send(
    new DeleteCommand({
      TableName: TABLE_NAME,
      Key: { key },
    })
  );
}

/**
 * Set multiple key-value pairs
 */
export async function mset(keys: string[], values: any[]): Promise<void> {
  const promises = keys.map((key, i) => set(key, values[i]));
  await Promise.all(promises);
}

/**
 * Get multiple values by keys
 */
export async function mget(keys: string[]): Promise<any[]> {
  if (keys.length === 0) return [];
  
  const result = await docClient.send(
    new BatchGetCommand({
      RequestItems: {
        [TABLE_NAME]: {
          Keys: keys.map(key => ({ key })),
        },
      },
    })
  );
  
  const items = result.Responses?.[TABLE_NAME] || [];
  const itemMap = new Map(items.map(item => [item.key, item.value]));
  
  // Return in same order as input keys
  return keys.map(key => itemMap.get(key));
}

/**
 * Delete multiple keys
 */
export async function mdel(keys: string[]): Promise<void> {
  const promises = keys.map(key => del(key));
  await Promise.all(promises);
}
