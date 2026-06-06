import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

interface TravelLog {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  rating: number;
  cost: number;
  content: string;
  imageUrl?: string;
  tags: string[];
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'data.json');

// Helper function to read from JSON, initializing file and folder if not present
async function readData(): Promise<{ items: TravelLog[] }> {
  try {
    // Ensure directory exists
    await fs.mkdir(DATA_DIR, { recursive: true });
    try {
      // Try to read file
      const fileData = await fs.readFile(DATA_FILE, 'utf-8');
      return JSON.parse(fileData);
    } catch (readError: any) {
      // If file doesn't exist, create it with initial empty structure
      if (readError.code === 'ENOENT') {
        const initialData = { items: [] };
        await fs.writeFile(DATA_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
        return initialData;
      }
      throw readError;
    }
  } catch (error) {
    console.error("Error reading data.json:", error);
    return { items: [] };
  }
}

// Helper function to write to JSON
async function writeData(data: { items: TravelLog[] }): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// GET: Read data from JSON file and return items
export async function GET() {
  const data = await readData();
  return NextResponse.json(data);
}

// POST: Add new log and write back to JSON file
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, destination, startDate, endDate, rating, cost, content, imageUrl, tags } = body;

    // Basic validation
    if (!title || !destination || !startDate || !endDate || rating === undefined || cost === undefined || !content) {
      return NextResponse.json({ error: '缺少必要欄位' }, { status: 400 });
    }

    const data = await readData();
    
    const newLog: TravelLog = {
      id: `trip_${Date.now()}`,
      title,
      destination,
      startDate,
      endDate,
      rating: Number(rating),
      cost: Number(cost),
      content,
      imageUrl: imageUrl || '',
      tags: Array.isArray(tags) ? tags : [],
      createdAt: new Date().toISOString()
    };

    data.items.push(newLog);
    await writeData(data);

    return NextResponse.json(newLog, { status: 201 });
  } catch (error) {
    console.error("POST file items error:", error);
    return NextResponse.json({ error: '無法處理請求' }, { status: 500 });
  }
}
