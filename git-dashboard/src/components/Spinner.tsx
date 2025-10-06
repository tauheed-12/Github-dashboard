import React from "react";
import "../SpinnerModal.css";

interface SpinnerModalProps {
    isOpen: boolean;
}

const Spinner: React.FC<SpinnerModalProps> = ({ isOpen }) => {
    if (!isOpen) return null;

    return (
        <div className="spinner-modal-overlay">
            <div className="spinner-modal">
                <div className="spinner"></div>
                <p className="spinner-text">Loading...</p>
            </div>
        </div>
    );
};

export default Spinner;
