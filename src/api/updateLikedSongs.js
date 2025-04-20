import fs from 'fs';
import path from 'path';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const likedSongs = req.body;
    const filePath = path.join(process.cwd(), 'public', 'likedSongs.json');
    
    // Write the updated liked songs to the JSON file
    fs.writeFileSync(filePath, JSON.stringify(likedSongs, null, 2));
    
    return res.status(200).json({ message: 'Liked songs updated successfully' });
  } catch (error) {
    console.error('Error updating liked songs:', error);
    return res.status(500).json({ message: 'Error updating liked songs' });
  }
} 