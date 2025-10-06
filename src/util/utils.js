import fs from "fs";
import Jimp from "jimp";
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import fetch from 'node-fetch';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);


// filterImageFromURL
// helper function to download, filter, and save the filtered image locally
// returns the absolute path to the local image
// INPUTS
//    inputURL: string - a publicly accessible url to an image file
// RETURNS
//    an absolute path to a filtered image locally saved file
export async function filterImageFromURL(inputURL) {
    try {
        // Fetch image manually
        const response = await fetch(inputURL);
        if (!response.ok) {
            throw new Error(`Image fetch failed with status ${response.status}`);
        }

        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.startsWith('image/')) {
            throw new Error(`URL does not point to a valid image. Content-Type: ${contentType}`);
        }

        const buffer = await response.buffer();
        const image = await Jimp.read(buffer);

        // Process image
        image.resize(256, 256).quality(60).greyscale();

        // Generate temp path
        const outpath = '/tmp/filtered.' + Math.floor(Math.random() * 2000) + '.jpg';
        const __dirname = path.dirname(fileURLToPath(import.meta.url));
        const fullOutPath = path.join(__dirname, outpath);

        await image.writeAsync(fullOutPath);
        return fullOutPath;

    } catch (err) {
        console.error(err);
        throw new Error("Could not process image.");
    }
}

// deleteLocalFiles
// helper function to delete files on the local disk
// useful to cleanup after tasks
// INPUTS
//    files: Array<string> an array of absolute paths to files
export async function deleteLocalFiles(files) {
    for (let file of files) {
        fs.unlinkSync(file);
    }
}