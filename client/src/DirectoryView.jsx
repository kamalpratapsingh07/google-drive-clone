import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Folder, File, FolderOpen } from "lucide-react";

function DirectoryView() {
  const BASE_URL = "http://localhost:4000";
  const [directoryItems, setDirectoryItems] = useState([]);
  const [directoriesList, setDirectoriesList] = useState([]);
  const [filesList, setFilesList] = useState([]);
  const [progress, setProgress] = useState(0);
  const [newFilename, setNewFilename] = useState("");
  const [newDirname, setNewDirname] = useState("");
  const { dirId } = useParams();

  async function getDirectoryItems() {
    const response = await fetch(`${BASE_URL}/directory/${dirId || ""}`);
    const data = await response.json();
    // setDirectoryItems(data);
    setDirectoriesList(data.directories);
    setFilesList(data.files);
  }
  useEffect(() => {
    getDirectoryItems();
  }, [dirId]);

  async function uploadFile(e) {
    const file = e.target.files[0];
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${BASE_URL}/file/${dirId || ""}`, true);
    xhr.setRequestHeader("filename", file.name);
    xhr.addEventListener("load", () => {
      console.log(xhr.response);
      getDirectoryItems();
    });
    xhr.upload.addEventListener("progress", (e) => {
      const totalProgress = (e.loaded / e.total) * 100;
      setProgress(totalProgress.toFixed(2));
    });
    xhr.send(file);
  }

  async function handleDelete(fileId) {
    const response = await fetch(`${BASE_URL}/file/${fileId}`, {
      method: "DELETE",
    });
    const data = await response.text();
    console.log(data);
    getDirectoryItems();
  }

  async function handleDeleteDir(dirID) {
    const response = await fetch(`${BASE_URL}/directory/${dirID}`, {
      method: "DELETE",
    });
    const data = await response.json();
    console.log(data);
    getDirectoryItems();
  }

  async function renameFile(oldFilename) {
    console.log({ oldFilename, newFilename });
    setNewFilename(oldFilename);
  }

  async function saveFilename(fileId) {
    const response = await fetch(`${BASE_URL}/file/${fileId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ newFilename }),
    });
    const data = await response.text();
    console.log(data);
    setNewFilename("");
    getDirectoryItems();
  }

  async function saveDir(dirId) {
    const response = await fetch(`${BASE_URL}/directory/${dirId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ newDirName: newFilename }),
    });
    const data = await response.text();
    console.log(data);
    setNewFilename("");
    getDirectoryItems();
  }

  async function handleCreateDirectory(e) {
    e.preventDefault();
    const url = `${BASE_URL}/directory/${dirId || ""}`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        dirname: newDirname,
      },
    });
    const data = await response.json();
    console.log(data);
    setNewDirname("");
    getDirectoryItems();
  }

  {/* UI start from Here */}

 return (
    <div className="main-container">
      <div className="image-container"></div>

      <div className="file-manager">
        
      <h1>My Files</h1>
      <input type="file" onChange={uploadFile} className="file-select"/>
      <input
        type="text"
        onChange={(e) => setNewFilename(e.target.value)}
        value={newFilename}
        placeholder="rename your file & folder"
      />
      <p>Progress: {progress}%</p>
      <form onSubmit={handleCreateDirectory}>
        <input
          type="text"
          onChange={(e) => setNewDirname(e.target.value)}
          value={newDirname}
          placeholder="create new folder"
          className="folder-input"
        />
        <button>Create Folder</button>
      </form>

      {directoriesList.map(({ name, id }) => (
      <div key={id}>
          <div className="image-container"></div>

          <Folder className="folder-icon"/>
          {name} <Link className="folder-btn" to={`/directory/${id}`}>Open</Link>{" "}
          <button className="folder-btn" onClick={() => renameFile(name)}>Rename</button>
          <button className="folder-btn" onClick={() => saveDir(id)}>Save</button>
          <button
            onClick={() => {
              handleDeleteDir(id);
            }}
            className="folder-btn"
          >
            Delete
          </button>
          <br />
        </div>
      ))}
      {filesList.map(({ name, id }) => (
        <div key={id} className="file-item">
          <File className="file-icon"/>
          {name} <a className="file-open" href={`${BASE_URL}/file/${id}`}>Open</a>{" "}
          <a className="file-download" href={`${BASE_URL}/file/${id}?action=download`}>Download</a>
          <button onClick={() => renameFile(name)} className="file-button">Rename</button>
          <button onClick={() => saveFilename(id)} className="file-button">Save</button>
          <button
            onClick={() => {
              handleDelete(id);
            }}
            className="file-button"
          >
            Delete
          </button>
          <br />
        </div>
      ))}
      </div>
    </div>
  );
}

export default DirectoryView;
