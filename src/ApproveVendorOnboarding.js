// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import axios from "axios";
// import "./ApprovePr.css"; // reuse the styles

// function FinanceApprovePr() {
//   const user = JSON.parse(localStorage.getItem("user"));
//   const [requests, setRequests] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [message, setMessage] = useState("");
//   const navigate = useNavigate();

//   useEffect(() => {
//     const fetchProcessedPRs = async () => {
//       try {
//         const response = await axios.get(
//           `https://autotask-backend.onrender.com/api/purchase-requests/processed?approverEmail=${user.email}`,
//           {
//             headers: {
//               Authorization: `Bearer ${localStorage.getItem("token")}`,
//             },
//           }
//         );
//         setRequests(response.data);
//       } catch (err) {
//         console.error("Fetch error:", err);
//         setMessage("Error fetching processed PRs.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     if (user?.email) fetchProcessedPRs();
//     else {
//       setMessage("User not logged in or email missing.");
//       setLoading(false);
//     }
//   }, [user?.email]);

//   const handleFinanceAction = async (prId, action) => {
//     try {
//       await axios.post(
//         `https://autotask-backend.onrender.com/api/purchase-requests/${prId}/finance-${action}`,
//         {
//           approverEmail: user.email,
//           department: "Finance",
//         },
//         {
//           headers: {
//             Authorization: `Bearer ${localStorage.getItem("token")}`,
//           },
//         }
//       );
//       setMessage(`✅ PR ${action === "approve" ? "approved" : "rejected"} successfully.`);
//       setRequests((prev) => prev.filter((pr) => pr._id !== prId));
//     } catch (err) {
//       console.error(err);
//       setMessage(`❌ Failed to ${action} PR.`);
//     }
//   };

//   return (
//     <>
//       <div className="top-right-home">
//         <button onClick={() => navigate("/protected")}>🏠 Home</button>
//       </div>
//       <div className="approve-container">
//         <h2>Finance Approval - Processed PRs</h2>

//         {message && <p className="message">{message}</p>}
//         {loading ? (
//           <p>Loading...</p>
//         ) : requests.length === 0 ? (
//           <p>No processed PRs to approve.</p>
//         ) : (
//           <div className="pr-list">
//             {requests.map((pr) => (
//               <div className="pr-card" key={pr._id}>
//                 <h3>PR #{pr._id}</h3>
//                 <p><strong>Requestor:</strong> {pr.requestor}</p>
//                 <p><strong>Department:</strong> {pr.department}</p>
//                 <p><strong>Items:</strong></p>
//                 <ul>
//                   {pr.items.map((item, index) => (
//                     <li key={index}>
//                       {item.material} — {item.quantity} {item.unit} — {item.description}
//                     </li>
//                   ))}
//                 </ul>
//                 <div className="button-group">
//                   <button
//                     className="approve-btn"
//                     onClick={() => handleFinanceAction(pr._id, "approve")}
//                   >
//                     ✅ Approve Entire PR
//                   </button>
//                   <button
//                     className="reject-btn"
//                     onClick={() => handleFinanceAction(pr._id, "reject")}
//                   >
//                     ❌ Reject Entire PR
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>
//     </>
//   );
// }

// export default FinanceApprovePr;







// import React, { useEffect, useState } from "react";
// // import { useNavigate } from "react-router-dom";
// import axios from "axios";
// import "./ApprovePr.css"; // Reuse the same CSS styles

// function FinanceApproveVendors() {
//   const user = JSON.parse(localStorage.getItem("user"));
//   const [vendors, setVendors] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [message, setMessage] = useState("");
//   // const navigate = useNavigate();

//   useEffect(() => {
//     const fetchPendingVendors = async () => {
//       try {
//         const response = await axios.get(
//           `https://autotask-backend.onrender.com/api/vendors/pending?approverEmail=${user.email}`,
//           {
//             headers: {
//               Authorization: `Bearer ${localStorage.getItem("token")}`,
//             },
//           }
//         );
//         setVendors(response.data);
//       } catch (err) {
//         console.error("Fetch error:", err);
//         setMessage("Error fetching pending vendor requests.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     if (user?.email) fetchPendingVendors();
//     else {
//       setMessage("User not logged in or email missing.");
//       setLoading(false);
//     }
//   }, [user?.email]);

//   const handleVendorAction = async (vendorId, action) => {
//     try {
//       await axios.post(
//         `https://autotask-backend.onrender.com/api/vendors/${vendorId}/${action}`,
//         {
//           approverEmail: user.email,
//         },
//         {
//           headers: {
//             Authorization: `Bearer ${localStorage.getItem("token")}`,
//           },
//         }
//       );
//       setMessage(`✅ Vendor ${action === "approve" ? "approved" : "rejected"} successfully.`);
//       setVendors((prev) => prev.filter((v) => v._id !== vendorId));
//     } catch (err) {
//       console.error(err);
//       setMessage(`❌ Failed to ${action} vendor.`);
//     }
//   };

//   return (
//     <>
//       {/* <div className="top-right-home">
//         <button onClick={() => navigate("/protected")}>🏠 Home</button>
//       </div> */}
//       <div className="approve-container">
//         <h2>Finance Approval - Pending Vendor Onboarding</h2>

//         {message && <p className="message">{message}</p>}
//         {loading ? (
//           <p>Loading...</p>
//         ) : vendors.length === 0 ? (
//           <p>No pending vendors to approve.</p>
//         ) : (
//           <div className="pr-list">
//             {vendors.map((vendor) => (
//               <div className="pr-card" key={vendor._id}>
//                 <h3>{vendor.vendorName} ({vendor.vendorType})</h3>
//                 <p><strong>GST:</strong> {vendor.gstNumber}</p>
//                 <p><strong>PAN:</strong> {vendor.panNumber}</p>
//                 {/* <p><strong>Email:</strong> {vendor.email}</p>
//                 <p><strong>Phone:</strong> {vendor.phone}</p> */}

//                 <div>
//                   <h4>Contacts:</h4>
//                   <ul>
//                     {vendor.contacts.map((c, i) => (
//                       <li key={i}>{c.name} — {c.email} — {c.phone} — {c.designation}</li>
//                     ))}
//                   </ul>
//                 </div>

//                 <div>
//                   <h4>Bank Accounts:</h4>
//                   <ul>
//                     {vendor.bankAccounts.map((b, i) => (
//                       <li key={i}>{b.bankName} — {b.accountNumber} — {b.ifscCode} — {b.accountType}</li>
//                     ))}
//                   </ul>
//                 </div>

//                 <div className="button-group">
//                   <button
//                     className="approve-btn"
//                     onClick={() => handleVendorAction(vendor._id, "approve")}
//                   >
//                     ✅ Approve Vendor
//                   </button>
//                   <button
//                     className="reject-btn"
//                     onClick={() => handleVendorAction(vendor._id, "reject")}
//                   >
//                     ❌ Reject Vendor
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>
//     </>
//   );
// }

// export default FinanceApproveVendors;





import React, { useEffect, useState } from "react";
import axios from "axios";
// import "./ApprovePr.css";
import "./ApprovedVendorsView.css";

function FinanceApproveVendors() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [vendors, setVendors] = useState([]);
  const [selectedVendorIndex, setSelectedVendorIndex] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchPendingVendors = async () => {
      try {
        const response = await axios.get(
          `https://autotask-backend.onrender.com/api/vendors/pending`,
          {
            params: { approverEmail: user.email },
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
        setVendors(response.data);
      } catch (err) {
        console.error("Fetch error:", err);
        setMessage("Error fetching pending vendor requests.");
      } finally {
        setLoading(false);
      }
    };

    if (user?.email) fetchPendingVendors();
    else {
      setMessage("User not logged in or email missing.");
      setLoading(false);
    }
  }, [user?.email]);

  const handleVendorAction = async (vendorId, action) => {
    try {
      await axios.post(
        `https://autotask-backend.onrender.com/api/vendors/${vendorId}/${action}`,
        { approverEmail: user.email },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      setMessage(`✅ Vendor ${action === "approve" ? "approved" : "rejected"} successfully.`);
      setVendors((prev) => prev.filter((v) => v._id !== vendorId));
      setSelectedVendorIndex(null);
    } catch (err) {
      console.error(err);
      setMessage(`❌ Failed to ${action} vendor.`);
    }
  };

  const renderVendorDetails = (vendor) => (
    <div className="vendor-details">
      <h3>{vendor.vendorName}</h3>
      <p><strong>Vendor Type:</strong> {vendor.vendorType}</p>
      <p><strong>GST Number:</strong> {vendor.gstNumber}</p>
      <p><strong>PAN Number:</strong> {vendor.panNumber}</p>

      <div>
        <h4>Contacts:</h4>
        <ul>
          {vendor.contacts.map((c, i) => (
            <li key={i}>{c.name} — {c.email} — {c.phone} — {c.designation}</li>
          ))}
        </ul>
      </div>

      <div>
        <h4>Bank Accounts:</h4>
        <ul>
          {vendor.bankAccounts.map((b, i) => (
            <li key={i}>{b.bankName} — {b.accountNumber} — {b.ifscCode} — {b.accountType}</li>
          ))}
        </ul>
      </div>

      <div className="button-group" style={{ marginTop: "20px" }}>
        <button
          className="approve-btn"
          onClick={() => handleVendorAction(vendor._id, "approve")}
        >
          ✅ Approve Vendor
        </button>
        <button
          className="reject-btn"
          onClick={() => handleVendorAction(vendor._id, "reject")}
        >
          ❌ Reject Vendor
        </button>
      </div>
    </div>
  );

  return (
    <div className="approved-vendors-container">
      <h2>Finance Approval - Pending Vendor Onboarding</h2>
      {message && <p className="message">{message}</p>}
      {loading ? (
        <p>Loading vendors...</p>
      ) : (
        <div className="details-list-control">
          <div className="list-control">
            <div className="vendor-list">
              {vendors.length === 0 ? (
                <p>No pending vendors to approve.</p>
              ) : (
                vendors.map((vendor, idx) => (
                  <div
                    key={vendor._id}
                    className={`vendor-item ${selectedVendorIndex === idx ? "active" : ""}`}
                    onClick={() => setSelectedVendorIndex(idx)}
                  >
                    {vendor.vendorName} | {vendor.vendorType}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="vendor-details-section">
            {selectedVendorIndex !== null ? (
              renderVendorDetails(vendors[selectedVendorIndex])
            ) : (
              <p>Select a vendor to view details.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default FinanceApproveVendors;
