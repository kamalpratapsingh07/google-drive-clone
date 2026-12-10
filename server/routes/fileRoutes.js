
import express from "express";
import { createWriteStream } from "fs";
import { randomUUID } from "crypto";
import { rm, writeFile } from "fs/promises";
import { pipeline } from "stream/promises";
import path from "path";

import directoriesData from "../directoriesDB.json" with { type: "json" };
import filesData from "../filesDB.json" with { type: "json" };

const router = express.Router();

const STORAGE_PATH = path.resolve("./storage");

// CREATE: Upload a file
router.post(["/", "/:parentDirId"], async (req, res) => {
  try {
    const parentDirId =
      req.params.parentDirId || directoriesData[0]?.id;

    const filename = req.headers.filename;

    if (!filename) {
      return res.status(400).json({
        message: "Filename is required!",
      });
    }

    const parentDirData = directoriesData.find(
      (directory) => directory.id === parentDirId
    );

    if (!parentDirData) {
      return res.status(404).json({
        message: "Parent directory not found!",
      });
    }

    const safeFilename = path.basename(filename);
    const id = randomUUID();
    const extension = path.extname(safeFilename);
    const fullFileName = `${id}${extension}`;

    const storagePath = path.join(STORAGE_PATH, fullFileName);

    await pipeline(req, createWriteStream(storagePath));

    filesData.push({
      id,
      extension,
      name: safeFilename,
      parentDirId,
    });

    parentDirData.files.push(id);

    await writeFile(
      "./filesDB.json",
      JSON.stringify(filesData, null, 2)
    );

    await writeFile(
      "./directoriesDB.json",
      JSON.stringify(directoriesData, null, 2)
    );

    res.status(201).json({
      message: "File Uploaded Successfully!",
      id,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: err.message,
    });
  }
});

// READ: Open or download a file
router.get("/:id", (req, res) => {
  const { id } = req.params;

  const fileData = filesData.find(
    (file) => file.id === id
  );

  if (!fileData) {
    return res.status(404).json({
      message: "File not found!",
    });
  }

  const storagePath = path.join(
    STORAGE_PATH,
    `${id}${fileData.extension}`
  );

  if (req.query.action === "download") {
    res.set(
      "Content-Disposition",
      `attachment; filename="${encodeURIComponent(fileData.name)}"`
    );
  }

  res.sendFile(storagePath, (err) => {
    if (err && !res.headersSent) {
      res.status(404).json({
        message: "File not found!",
      });
    }
  });
});

// UPDATE: Rename a file
router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { newFilename } = req.body;

    const fileData = filesData.find(
      (file) => file.id === id
    );

    if (!fileData) {
      return res.status(404).json({
        message: "File not found!",
      });
    }

    if (
      typeof newFilename !== "string" ||
      !newFilename.trim() ||
      path.basename(newFilename.trim()) !== newFilename.trim()
    ) {
      return res.status(400).json({
        message: "A valid filename is required!",
      });
    }

    fileData.name = newFilename.trim();

    await writeFile(
      "./filesDB.json",
      JSON.stringify(filesData, null, 2)
    );

    res.json({
      message: "File Renamed Successfully!",
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

// DELETE: Delete a file
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const fileIndex = filesData.findIndex(
      (file) => file.id === id
    );

    if (fileIndex === -1) {
      return res.status(404).json({
        message: "File not found!",
      });
    }

    const fileData = filesData[fileIndex];

    const parentDirData = directoriesData.find(
      (directory) => directory.id === fileData.parentDirId
    );

    if (!parentDirData) {
      return res.status(404).json({
        message: "Parent directory not found!",
      });
    }

    const storagePath = path.join(
      STORAGE_PATH,
      `${id}${fileData.extension}`
    );

    await rm(storagePath, { force: true });

    filesData.splice(fileIndex, 1);

    parentDirData.files = parentDirData.files.filter(
      (fileId) => fileId !== id
    );

    await writeFile(
      "./filesDB.json",
      JSON.stringify(filesData, null, 2)
    );

    await writeFile(
      "./directoriesDB.json",
      JSON.stringify(directoriesData, null, 2)
    );

    res.json({
      message: "File Deleted Successfully!",
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: err.message,
    });
  }
});

export default router;
