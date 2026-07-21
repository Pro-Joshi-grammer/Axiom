import assert from 'assert';
import { validateGraph } from '../lib/graphValidation.js';
import { calculateGraphCost, calculateCompareClouds, getNodeCost } from '../lib/pricingEngine.js';

console.log('Running tests for pricing engine and graph validation...');

// 1. Test Node Validation Logic
console.log('Testing validateGraph()...');

const validGraph = {
  nodes: [
    { id: 'n1', category: 'compute', provider: 'aws', tier: 'small', label: 'App VM' },
    { id: 'n2', category: 'database', provider: 'aws', tier: 'medium', label: 'DB Server' }
  ],
  edges: [
    { from: 'n1', to: 'n2' }
  ]
};

const validationSuccess = validateGraph(validGraph);
assert.strictEqual(validationSuccess.valid, true, 'Valid graph should pass validation');

const invalidGraphCategory = {
  nodes: [
    { id: 'n1', category: 'invalid_category_here', provider: 'aws', tier: 'small', label: 'App VM' }
  ],
  edges: []
};

const validationFailCategory = validateGraph(invalidGraphCategory);
assert.strictEqual(validationFailCategory.valid, false, 'Invalid category should fail validation');
// validateGraph returns generic "Invalid node" — check for "Invalid" substring
assert.ok(validationFailCategory.error?.includes('Invalid'), 'Error should mention invalid node');

const invalidGraphEdge = {
  nodes: [
    { id: 'n1', category: 'compute', provider: 'aws', tier: 'small', label: 'App VM' }
  ],
  edges: [
    { from: 'n1', to: 'non_existent_node' }
  ]
};

const validationFailEdge = validateGraph(invalidGraphEdge);
assert.strictEqual(validationFailEdge.valid, false, 'Edge referencing non-existent node should fail validation');
assert.ok(validationFailEdge.error?.includes('Invalid'), 'Error should mention invalid edge');

console.log('✓ validateGraph() tests passed.');

// 2. Test Pricing Engine Logic
console.log('Testing pricing engine calculations...');

// AWS Compute Small (us-east-1) = 31
const nodeAwsComputeSmall = { id: 'n1', category: 'compute' as const, provider: 'aws' as const, tier: 'small' as const, label: 'test' };
const cost = getNodeCost(nodeAwsComputeSmall);
assert.strictEqual(cost, 31, 'AWS Compute Small should cost 31');

// GCP Database Large = 442
const nodeGcpDbLarge = { id: 'n2', category: 'database' as const, provider: 'gcp' as const, tier: 'large' as const, label: 'test' };
const dbCost = getNodeCost(nodeGcpDbLarge);
assert.strictEqual(dbCost, 442, 'GCP Database Large should cost 442');

// Total Cost: AWS Compute Small (31) + GCP Database Large (442) = 473
const testGraph = {
  nodes: [nodeAwsComputeSmall, nodeGcpDbLarge],
  edges: []
};
const graphCost = calculateGraphCost(testGraph);
assert.strictEqual(graphCost.totalCost, 473, 'Total graph cost calculation should sum nodes correctly');
assert.strictEqual(graphCost.breakdown.length, 2, 'Breakdown should list all nodes');

console.log('✓ Pricing engine calculations passed.');

// 3. Test Compare Clouds Logic
console.log('Testing Compare Clouds calculations...');

const comparison = calculateCompareClouds(testGraph);
// AWS total: Compute Small (31) + Database Large (465) = 496
// Azure total: Compute Small (33) + Database Large (488) = 521
// GCP total: Compute Small (29) + Database Large (442) = 471

const awsResult = comparison.find(c => c.provider === 'aws');
const azureResult = comparison.find(c => c.provider === 'azure');
const gcpResult = comparison.find(c => c.provider === 'gcp');

assert.ok(awsResult && azureResult && gcpResult, 'All three cloud providers must be represented in compare clouds');
assert.strictEqual(awsResult.totalCost, 496, 'Compare Clouds AWS sum should be 496');
assert.strictEqual(azureResult.totalCost, 521, 'Compare Clouds Azure sum should be 521');
assert.strictEqual(gcpResult.totalCost, 471, 'Compare Clouds GCP sum should be 471');

console.log('✓ Compare Clouds calculations passed.');
console.log('All tests passed successfully!');
