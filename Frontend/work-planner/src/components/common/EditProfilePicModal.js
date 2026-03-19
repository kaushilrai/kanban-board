import { useState, useRef } from "react";
import "./EditProfilePicModal.css";

const EditProfilePicModal = ({ isOpen, onClose, currentImage, onSave }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(currentImage);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = () => {
    if (selectedFile) {
      onSave(selectedFile);
    }
    onClose();
  };

  const handleCancel = () => {
    setSelectedFile(null);
    setPreview(currentImage);
    onClose();
  };

  return (
    <div className="modal-backdrop profile-modal-backdrop" onClick={handleCancel}>
      <div className="modal-card profile-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Edit Profile Picture</h2>
          <button className="close-btn" onClick={handleCancel}>×</button>
        </div>

        <div className="modal-body">
          <div className="profile-image-preview">
            <img src={preview} alt="Preview" className="preview-img" />
          </div>

          <div className="upload-controls">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleFileSelect}
              hidden
            />
            <button className="btn-outline" onClick={() => fileInputRef.current.click()}>
              Choose Image
            </button>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-outline" onClick={handleCancel}>Cancel</button>
          <button className="btn-primary" onClick={handleSave}>Save</button>
        </div>
      </div>
    </div>
  );
};

export default EditProfilePicModal;
