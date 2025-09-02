import { type BooleanSimplificationRequest, type BooleanSimplificationResponse } from "@shared/schema";

export interface IStorage {
  // This tool is stateless, no persistent storage needed
  // All processing happens in real-time
}

export class MemStorage implements IStorage {
  constructor() {
    // No storage needed for this application
  }
}

export const storage = new MemStorage();
