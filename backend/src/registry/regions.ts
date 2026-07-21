import type { RegionDefinition } from './schema.js';

export const REGIONS: RegionDefinition[] = [
  // ── AWS ──
  { id: 'us-east-1', name: 'us-east-1', displayName: 'US East (N. Virginia)', provider: 'aws', location: 'US East' },
  { id: 'us-west-1', name: 'us-west-1', displayName: 'US West (N. California)', provider: 'aws', location: 'US West' },
  { id: 'us-west-2', name: 'us-west-2', displayName: 'US West (Oregon)', provider: 'aws', location: 'US West' },
  { id: 'eu-west-1', name: 'eu-west-1', displayName: 'EU (Ireland)', provider: 'aws', location: 'Europe' },
  { id: 'eu-central-1', name: 'eu-central-1', displayName: 'EU (Frankfurt)', provider: 'aws', location: 'Europe' },
  { id: 'ap-south-1', name: 'ap-south-1', displayName: 'Asia Pacific (Mumbai)', provider: 'aws', location: 'Asia Pacific' },
  { id: 'ap-south-2', name: 'ap-south-2', displayName: 'Asia Pacific (Hyderabad)', provider: 'aws', location: 'Asia Pacific' },
  { id: 'ap-southeast-1', name: 'ap-southeast-1', displayName: 'Asia Pacific (Singapore)', provider: 'aws', location: 'Asia Pacific' },
  { id: 'ap-northeast-1', name: 'ap-northeast-1', displayName: 'Asia Pacific (Tokyo)', provider: 'aws', location: 'Asia Pacific' },

  // ── Azure ──
  { id: 'eastus', name: 'eastus', displayName: 'East US', provider: 'azure', location: 'US East' },
  { id: 'westus', name: 'westus', displayName: 'West US', provider: 'azure', location: 'US West' },
  { id: 'westeurope', name: 'westeurope', displayName: 'West Europe', provider: 'azure', location: 'Europe' },
  { id: 'northeurope', name: 'northeurope', displayName: 'North Europe', provider: 'azure', location: 'Europe' },
  { id: 'southindia', name: 'southindia', displayName: 'South India', provider: 'azure', location: 'Asia Pacific' },
  { id: 'westindia', name: 'westindia', displayName: 'West India', provider: 'azure', location: 'Asia Pacific' },

  // ── GCP ──
  { id: 'us-east1', name: 'us-east1', displayName: 'South Carolina', provider: 'gcp', location: 'US East' },
  { id: 'us-west1', name: 'us-west1', displayName: 'Oregon', provider: 'gcp', location: 'US West' },
  { id: 'us-central1', name: 'us-central1', displayName: 'Iowa', provider: 'gcp', location: 'US Central' },
  { id: 'europe-west1', name: 'europe-west1', displayName: 'Belgium', provider: 'gcp', location: 'Europe' },
  { id: 'asia-south1', name: 'asia-south1', displayName: 'Mumbai', provider: 'gcp', location: 'Asia Pacific' },
];
