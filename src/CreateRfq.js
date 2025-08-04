
import React, { useState, useEffect } from "react";
import axios from "axios";
import "./PendingPo.css";

function PendingPoView({goToCreateSelectedRfq, setRfqData}) {
  const user = JSON.parse(localStorage.getItem("user"));
  const [pendingItems, setPendingItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
    const [selectedItems, setSelectedItems] = useState([]);

const handleSelectAll = () => {
  if (selectedItems.length === pendingItems.length) {
    setSelectedItems([]); // unselect all
  } else {
    setSelectedItems(pendingItems.map((_, idx) => idx));
  }
};


        const handleCreatePo = () => {
        // alert(`Creating PO for selected items: ${selectedItems.join(", ")}`);
        // console.log("pending_items", pendingItems);

        // Filter pendingItems where index is in selectedItems
        const filteredPoData = pendingItems.filter((_, index) => selectedItems.includes(index));

        setRfqData(filteredPoData);
        console.log("filteredPoData", filteredPoData);

        goToCreateSelectedRfq();
        };

  useEffect(() => {
    const fetchPendingPOs = async () => {
      try {
        const response = await axios.get(
          `https://autotask-backend.onrender.com/api/purchase-requests/items-with-pending-po?email=${user.email}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
        setPendingItems(response.data);
      } catch (err) {
        console.error("Fetch error:", err);
        setMessage("Error fetching pending PO items.");
      } finally {
        setLoading(false);
      }
    };

    if (user?.email) {
      fetchPendingPOs();
    } else {
      setMessage("User not logged in or email missing.");
      setLoading(false);
    }
  }, [user?.email]);

  const renderItemDetails = (item) => (
    <div className="item-details">
      <h3>Material: {item.material}</h3>
      <p><strong>Item ID:</strong> {item._id}</p>
      <p><strong>PR ID:</strong> {item.prId}</p>
      <p><strong>Quantity:</strong> {item.quantity}</p>
      <p><strong>Unit:</strong> {item.unit}</p>
      <p><strong>Delivery Date:</strong> {new Date(item.deliveryDate).toLocaleDateString()}</p>
      <p><strong>Cost Center:</strong> {item.costCenter}</p>
      <p><strong>Description:</strong> {item.description}</p>
      <p><strong>PO Creation Status:</strong> {item.statusPo}</p>
      <p><strong>Assigned Status:</strong> {item.poCreationAssignedStatus}</p>
      <p><strong>Assigned By:</strong> {item.poCreationAssignedBy}</p>
      <p><strong>Assigned Type:</strong> {item.poCreationAssignedType}</p>
      <p><strong>Assigned Mechanism:</strong> {item.poCreationAssignedMechanism}</p>
    </div>
  );

  return (
   

    <div className="pending-po-container">
  <h2>Generate RFQ</h2>
  {message && <p className="message">{message}</p>}
  {loading ? (
    <p>Loading...</p>
  ) : (
    <div className="details-list-control">

      <div className="list-control">
        <div className="po-controls">
          <button onClick={handleSelectAll}>Select All</button>
          <button onClick={handleCreatePo}>Create RFQ</button>
        </div>

            <div className="po-list">
                {pendingItems.length === 0 ? (
                    <p>No item to generate RFQ.</p>
                ) : (
                    pendingItems.map((item, idx) => (
                    <div
                        key={idx}
                        className={`po-item ${selectedItem === idx ? "active" : ""}`}
                        onClick={() => setSelectedItem(idx)}
                    >
                        <input
                        type="checkbox"
                        checked={selectedItems.includes(idx)}
                        onChange={() => {
                            setSelectedItems((prev) =>
                            prev.includes(idx)
                                ? prev.filter((i) => i !== idx)
                                : [...prev, idx]
                            );
                        }}
                        onClick={(e) => e.stopPropagation()} // Prevent item select on checkbox click
                        />
                        <span className="po-item-text">
                        Item#: {item._id} | {item.material} — {item.quantity} {item.unit}
                        </span>
                    </div>
                    ))
                )}
            </div>

      </div>

      <div className="po-details">
        {selectedItem !== null ? (
          renderItemDetails(pendingItems[selectedItem])
        ) : (
          <p>Select an item to view details.</p>
        )}
      </div>

    </div>
  )}
</div>

  );
}

export default PendingPoView;
