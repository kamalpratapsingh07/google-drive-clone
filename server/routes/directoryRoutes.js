
import express from "express";
import { rm, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

import directoriesData from "../directoriesDB.json" with { type: "json" };
import filesData from "../filesDB.json" with { type: "json" };

const router = express.Router();

// Helper: Save directory and file metadata
async function saveDatabase() {
  await writeFile(
    "./directoriesDB.json",
    JSON.stringify(directoriesData, null, 2)
  );

  await writeFile(
    "./filesDB.json",
    JSON.stringify(filesData, null, 2)
  );
}

// READ: Get root directory or a specific directory
router.get(["/", "/:id"], async (req, res) => {
  try {
    const { id } = req.params;

    const directoryData = id
      ? directoriesData.find((directory) => directory.id === id)
      : directoriesData[0];

    if (!directoryData) {
      return res.status(404).json({ message: "Directory not found!" });
    }

    const files = directoryData.files
      .map((fileId) =>
        filesData.find((file) => file.id === fileId)
      )
      .filter(Boolean);

    const directories = directoryData.directories
      .map((dirId) =>
        directoriesData.find((dir) => dir.id === dirId)
      )
      .filter(Boolean)
      .map(({ id, name }) => ({ id, name }));

    res.json({
      ...directoryData,
      files,
      directories,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE: Create a new directory
router.post(["/", "/:parentDirId"], async (req, res) => {
  try {
    const parentDirId = req.params.parentDirId || directoriesData[0]?.id;
    const { dirname } = req.headers;

    if (!dirname) {
      return res.status(400).json({
        message: "Directory name is required!",
      });
    }

    const parentDir = directoriesData.find(
      (dir) => dir.id === parentDirId
    );

    if (!parentDir) {
      return res.status(404).json({
        message: "Parent directory not found!",
      });
    }

    const id = randomUUID();

    parentDir.directories.push(id);

    directoriesData.push({
      id,
      name: dirname,
      parentDirId,
      files: [],
      directories: [],
    });

    await writeFile(
      "./directoriesDB.json",
      JSON.stringify(directoriesData, null, 2)
    );

    res.status(201).json({
      message: "Directory Created!",
      id,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE: Rename directory
router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { newDirName } = req.body;

    if (!newDirName) {
      return res.status(400).json({
        message: "New directory name is required!",
      });
    }

    const dirData = directoriesData.find(
      (dir) => dir.id === id
    );

    if (!dirData) {
      return res.status(404).json({
        message: "Directory not found!",
      });
    }

    dirData.name = newDirName;

    await writeFile(
      "./directoriesDB.json",
      JSON.stringify(directoriesData, null, 2)
    );

    res.json({ message: "Directory Renamed!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Helper: Recursively delete directory and its contents
async function deleteDirectoryContents(directoryId) {
  const directoryIndex = directoriesData.findIndex(
    (dir) => dir.id === directoryId
  );

  if (directoryIndex === -1) {
    return;
  }

  const directoryData = directoriesData[directoryIndex];

  // Delete nested directories first
  for (const dirId of [...directoryData.directories]) {
    await deleteDirectoryContents(dirId);
  }

  // Delete files from storage and database
  for (const fileId of directoryData.files) {
    const fileIndex = filesData.findIndex(
      (file) => file.id === fileId
    );

    if (fileIndex !== -1) {
      const fileData = filesData[fileIndex];

      await rm(
        path.join("./storage", `${fileId}${fileData.extension}`),
        { force: true }
      );

      filesData.splice(fileIndex, 1);
    }
  }

  // Remove directory from database
  directoriesData.splice(directoryIndex, 1);
}

// DELETE: Delete directory
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const directoryData = directoriesData.find(
      (dir) => dir.id === id
    );

    if (!directoryData) {
      return res.status(404).json({
        message: "Directory not found!",
      });
    }

    // Prevent deletion of root directory
    if (!directoryData.parentDirId) {
      return res.status(400).json({
        message: "Root directory cannot be deleted!",
      });
    }

    const parentDir = directoriesData.find(
      (dir) => dir.id === directoryData.parentDirId
    );

    await deleteDirectoryContents(id);

    if (parentDir) {
      parentDir.directories = parentDir.directories.filter(
        (dirId) => dirId !== id
      );
    }

    await saveDatabase();

    res.json({ message: "Directory Deleted!" });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: err.message,
    });
  }
});

export default router;
