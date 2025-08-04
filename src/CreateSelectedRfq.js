

import React, { useState, useEffect, useRef } from 'react';
import './CreateSelectedPo.css';
import axios from "axios";
import TextareaAutosize from 'react-textarea-autosize';
import AddTermsDialog from "./AddTermsDialog";

const PORequestPage = ({goBack, poData, setPoData, containerRef, dialogRef, updateDialogPosition, poDataPreview, setRfqDataPreview, goToRfqPreviewView }) => {
     const user = JSON.parse(localStorage.getItem("user"));
  const [expandedTiles, setExpandedTiles] = useState({});
  const [formFields, setFormFields] = useState({});
  const [selectedVendors, setSelectedVendors] = useState({});
  const [showVendorDialog, setShowVendorDialog] = useState(false);
  const [currentTileIndex, setCurrentTileIndex] = useState(null);
   const [onboardedVendors, setOnboardedVendors] = useState([]); // <-- Fetched vendors
   const [message, setMessage] = useState("");
   const [loading, setLoading] = useState(true);
   const [selectedItem, setSelectedItem] = useState(null);
    const [selectedVendorIndex, setSelectedVendorIndex] = useState(null);
   const [ showPriceBuilder, setShowPriceBuilder] = useState(false);

    const [selectedItems, setSelectedItems] = useState({}); // for selected vendors

 const [vendorDetails, setVendorDetails] = useState([]); // for vendor's charges table
 const [termsDetails, setTermsDetails] = useState([]);
 const [splitLine, setSplitLine] = useState([]); // for split button functionality. it will store multiple quantity, price line per vendor

//  const [openTermsDialogs, setOpenTermsDialogs] = useState({});
// const [selectedVendorId, setSelectedVendorId] = useState(null);

const [selectedVendorContext, setSelectedVendorContext] = useState(null);
// structure: { index, vIdx, lineIndex }
const [openTermsDialogs, setOpenTermsDialogs] = useState({});



const handleSelectAll = () => {
  const allVendorIds = onboardedVendors.map((vendor) => vendor.id);
  const allVendorsSelected = (selectedItems[currentTileIndex] || []).length === onboardedVendors.length;

  setSelectedItems((prev) => ({
    ...prev,
    [currentTileIndex]: allVendorsSelected ? [] : allVendorIds,
  }));

  setSelectedVendors((prev) => ({
    ...prev,
    [currentTileIndex]: allVendorsSelected
      ? []
      : onboardedVendors.map((vendor) => ({ ...vendor, quantity: '' })),
  }));
};
  
  useEffect(() => {
    window.addEventListener('resize', updateDialogPosition);

    // Initial positioning
    updateDialogPosition();

    return () => {
      window.removeEventListener('resize', updateDialogPosition);
    };
  }, [showVendorDialog]);

  useEffect(() => {
    if (showVendorDialog) {
        fetchVendors();
      updateDialogPosition();
    }
  }, [showVendorDialog]);

  useEffect(() => {
    if (showPriceBuilder) {
    
      updateDialogPosition();
    }
  }, [showPriceBuilder]);

const fetchVendors = async () => {
  try {
    const response = await axios.get('https://autotask-backend.onrender.com/api/vendors/approved', {
      params: { approverEmail: user.email },  // query params
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    setOnboardedVendors(response.data);
    setLoading(false);
  } catch (error) {
    console.error('Failed to fetch vendors', error);
  }
};

  const toggleTile = (index) => {
    setExpandedTiles((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };


const handleVendorLineChange = (tileIdx, vendorIdx, lineIdx, field, value) => {
  setSplitLine((prev) => {
    const updated = [...prev];
    const vendorLines = [...(updated[tileIdx]?.[vendorIdx]?.lines || [])];

    // Update the specific field in the line
    vendorLines[lineIdx] = {
      ...vendorLines[lineIdx],
      [field]: value,
    };

    // Ensure vendor entry exists
    if (!updated[tileIdx]) updated[tileIdx] = [];
    if (!updated[tileIdx][vendorIdx]) updated[tileIdx][vendorIdx] = { lines: [] };

    // Set updated lines
    updated[tileIdx][vendorIdx].lines = vendorLines;

    return updated;
  });
};

const addTermsField = (tileIndex, vendorIndex, lineIndex) => {
    //openPriceBuilderDialog (tileIndex, vendorIndex, lineIndex);
  setTermsDetails(prev => {
    const updated = prev.map((tile, i) => {
      if (i !== tileIndex) return tile;

      const newTile = [...tile];
      const vendor = newTile[vendorIndex];

      if (!vendor) return tile;

      const newVendor = { ...vendor };

      // Ensure lines array exists
      const lines = [...(newVendor.lines || [])];

      // Ensure the target line exists
      const currentLine = lines[lineIndex] || {};

      const updatedTerms = [
        ...(currentLine.terms || []),
      
        { label: '', description: '' }
      ];

      lines[lineIndex] = {
        ...currentLine,
        terms: updatedTerms
      };

      newVendor.lines = lines;
      newTile[vendorIndex] = newVendor;

      return newTile;
    });

    return updated;
  });
};




const handleDeleteTerm = (tileIndex, vendorIndex, lineIndex, termIndex) => {
  setTermsDetails(prev => {
    return prev.map((tile, tIdx) => 
      tIdx === tileIndex
        ? tile.map((vendor, vIdx) => 
            vIdx === vendorIndex
              ? {
                  ...vendor,
                  lines: vendor.lines.map((line, lIdx) =>
                    lIdx === lineIndex
                      ? {
                          ...line,
                          terms: line.terms.filter((_, cIdx) => cIdx !== termIndex)
                        }
                      : line
                  )
                }
              : vendor
          )
        : tile
    );
  });
};


const updateTermField = (tileIndex, vendorIndex, lineIndex, chargeIndex, field, value) => {
  setTermsDetails((prevDetails) => {
    const updatedDetails = [...prevDetails]; // Shallow copy of outer array

    // Initialize tile if not present
    if (!updatedDetails[tileIndex]) updatedDetails[tileIndex] = [];

    // Initialize vendor if not present
    if (!updatedDetails[tileIndex][vendorIndex]) {
      updatedDetails[tileIndex][vendorIndex] = { lines: [] };
    }

    const vendor = updatedDetails[tileIndex][vendorIndex];

    // Initialize lines array if missing
    if (!vendor.lines) vendor.lines = [];

    // Initialize line object if missing
    if (!vendor.lines[lineIndex]) {
      vendor.lines[lineIndex] = { charges: [] };
    }

    const line = vendor.lines[lineIndex];

    // Initialize charges array if missing
    if (!line.terms) line.terms = [];

    // Make a copy of charges and update the specific charge
    const terms = [...line.terms];
    if (terms[chargeIndex]) {
      terms[chargeIndex] = {
        ...terms[chargeIndex],
        [field]: value,
      };
    }

    // Assign updated charges back to the line
    line.terms = terms;
    vendor.lines[lineIndex] = line;
    updatedDetails[tileIndex][vendorIndex] = vendor;

    return updatedDetails;
  });
};


  const openVendorDialog = (tileIndex) => {
    setCurrentTileIndex(tileIndex);
    setShowVendorDialog(true);
  };


  const closeVendorDialog = () => {
    setShowVendorDialog(false);
    setCurrentTileIndex(null);
  };




const handleVendorCheckboxToggle = (vendor) => {

  const isAlreadySelected =
    selectedVendors[currentTileIndex]?.some((v) => v.id === vendor.id) ?? false;

  // 1. Update selected vendors
  setSelectedVendors((prev) => {
    const currentVendors = prev[currentTileIndex] || [];
    const updatedVendors = isAlreadySelected
      ? currentVendors.filter((v) => v.id !== vendor.id)
      : [...currentVendors, { ...vendor, totalValue: '' }];

    return {
      ...prev,
      [currentTileIndex]: updatedVendors,
    };
  });

  // 2. Update selected items
  setSelectedItems((prev) => {
    const currentSelected = prev[currentTileIndex] || [];
    const updatedSelection = isAlreadySelected
      ? currentSelected.filter((id) => id !== vendor.id)
      : [...currentSelected, vendor.id];

    return {
      ...prev,
      [currentTileIndex]: updatedSelection,
    };
  });


setVendorDetails((prev) => {
  const current = prev[currentTileIndex] || [];

  if (isAlreadySelected) {
    // Remove vendor
    const updatedForTile = current.filter((_, i) =>
      selectedVendors[currentTileIndex]?.[i]?.id !== vendor.id
    );

    const updated = [...prev];
    updated[currentTileIndex] = updatedForTile;
    return updated;
  } else {
    // Add vendor and sync with splitLine
    const lines = [
      {
        charges: [], // Initialize charges per line
        
      },
    ];

    const updatedForTile = [...current, { lines }];
    const updated = [...prev];
    updated[currentTileIndex] = updatedForTile;
    return updated;
  }
});


setTermsDetails((prev) => {
  const current = prev[currentTileIndex] || [];

  if (isAlreadySelected) {
    // Remove vendor
    const updatedForTile = current.filter((_, i) =>
      selectedVendors[currentTileIndex]?.[i]?.id !== vendor.id
    );

    const updated = [...prev];
    updated[currentTileIndex] = updatedForTile;
    return updated;
  } else {
    // Add vendor and sync with splitLine
    const lines = [
      {
        
        terms: [], // Initialize terms per line
        
      },
    ];

    const updatedForTile = [...current, { lines }];
    const updated = [...prev];
    updated[currentTileIndex] = updatedForTile;
    return updated;
  }
});

  // 4. Update splitLine immutably
  setSplitLine((prev) => {
    const current = prev[currentTileIndex] || [];

    const updatedForTile = isAlreadySelected
      ? current.filter((_, i) => selectedVendors[currentTileIndex]?.[i]?.id !== vendor.id)
      : [
          ...current,
          {
            lines: [
              {
                product: '',
                hsnSac: '',
                quantity: '',
                price: '',
                pricePerUnit: '',
                unit: '',
              },
            ],
          },
        ];

    const updated = [...prev];
    updated[currentTileIndex] = updatedForTile;
    return updated;
  });
};




const handleDeleteVendor = (tileIndex, vendorIndex) => {
  setSelectedVendors((prev) => {
    const updatedVendors = [...(prev[tileIndex] || [])];
    const vendorIdToRemove = updatedVendors[vendorIndex]?.id;
    updatedVendors.splice(vendorIndex, 1);

    // Update selectedItems here
    setSelectedItems((prevItems) => {
      const updatedSelected = (prevItems[tileIndex] || []).filter(
        (id) => id !== vendorIdToRemove
      );

      return {
        ...prevItems,
        [tileIndex]: updatedSelected,
      };
    });

    setVendorDetails((prevDetails) => {
      const updatedDetails = [...prevDetails];
      if (updatedDetails[tileIndex]) {
        updatedDetails[tileIndex].splice(vendorIndex, 1);
      }
      return updatedDetails;
    });

    setTermsDetails((prevDetails) => {
      const updatedDetails = [...prevDetails];
      if (updatedDetails[tileIndex]) {
        updatedDetails[tileIndex].splice(vendorIndex, 1);
      }
      return updatedDetails;
    });

       // Reset splitLine
    setSplitLine((prevSplit) => {
      const updatedSplit = [...prevSplit];
      if (updatedSplit[tileIndex]) {
        updatedSplit[tileIndex].splice(vendorIndex, 1);
      }
      return updatedSplit;
    });

    return {
      ...prev,
      [tileIndex]: updatedVendors,
    };

    
  });

};

  const handleSubmit = async () => {
  //   if (!validateVendorQuantities()) {
  //   return; // Stop submission if validation fails
  // }

const mergedVendorsMap = new Map();

poData.forEach((item, itemIndex) => {
  const vendors = selectedVendors[itemIndex] || [];

  vendors.forEach((vendor, vendorIndex) => {
    const vendorId = vendor.id;
    const itemId = item._id;

    const lines = splitLine?.[itemIndex]?.[vendorIndex]?.lines || [];
    const chargeLines = vendorDetails?.[itemIndex]?.[vendorIndex]?.lines || [];
    const termLines = termsDetails?.[itemIndex]?.[vendorIndex]?.lines || [];

    const lineObjects = lines.map((line, lineIndex) => ({
      product: line.product || item.material,
      hsnSac: line.hsnSac,
      deliveryDate: item.deliveryDate,
      quantity: line.quantity || item.quantity,
      unitOfMeasurement: line.unit || item.unit,
  
      charges: chargeLines?.[lineIndex]?.charges || [],
      terms: termLines?.[lineIndex]?.terms || [],
      prId: item.prId,
      itemId: itemId
    }));

    if (!mergedVendorsMap.has(vendorId)) {
      mergedVendorsMap.set(vendorId, {
        vendorId,
        vendorName: vendor.name,
        contacts: vendor.contacts,
        gstNumber: vendor.gstNumber,
        panNumber: vendor.panNumber,
        items: {}  // Items indexed by itemId
      });
    }

    const vendorData = mergedVendorsMap.get(vendorId);

    if (!vendorData.items[itemId]) {
      vendorData.items[itemId] = {
        lines: [],
        totalValue: 0
      };
    }

    vendorData.items[itemId].lines.push(...lineObjects);
    vendorData.items[itemId].totalValue += vendor.totalValue;
  });
});

const payload = [
  {
    vendors: Array.from(mergedVendorsMap.values())
  }
];

setRfqDataPreview(payload);
console.log("payload", payload);
goToRfqPreviewView();

    
  };

  const renderVendorDetails = (vendor) => (
    <div className="vendor-details">
      <h3>{vendor.name}</h3>
      <p><strong>Vendor Type:</strong> {vendor.vendorType}</p>
      <p><strong>GST Number:</strong> {vendor.gstNumber}</p>
      <p><strong>PAN Number:</strong> {vendor.panNumber}</p>
      <p><strong>Contacts:</strong></p>
      <ul>
        {vendor.contacts?.map((contact, idx) => (
          <li key={idx}>
            {contact.name} - {contact.email} - {contact.phone}
          </li>
        ))}
      </ul>
      <p><strong>Bank Accounts:</strong></p>
      <ul>
        {vendor.bankAccounts?.map((account, idx) => (
          <li key={idx}>
            A/C: {account.accountNumber} - IFSC: {account.ifscCode}
          </li>
        ))}
      </ul>
    </div>
  );


const validateVendorQuantities = () => {
  for (let i = 0; i < poData.length; i++) {
    const vendors = selectedVendors[i] || [];
    
    const totalVendorQuantity = vendors.reduce((sum, vendor) => {
      return sum + Number(vendor.quantity || 0);
    }, 0);

    if (totalVendorQuantity !== poData[i].quantity) {
      alert(`Total quantity for material "${poData[i].material}" does not match. Expected: ${poData[i].quantity}, Entered: ${totalVendorQuantity}`);
      return false;
    }

    for (let vendor of vendors) {
      if (vendor.price === undefined || vendor.price === null || vendor.price === '' || Number(vendor.price) <= 0) {
        alert(`Price is missing or invalid for vendor "${vendor.name}" in material "${poData[i].material}".`);
        return false;
      }
    }
  }
  return true;
};



  return (
    <div className="po-container" >
         {/* <div className={`po-content ${showVendorDialog ? 'blurred' : ''}`}> */}
         <div className={`po-content ${showVendorDialog || showPriceBuilder ? 'blurred' : ''}`}>

      <h1>RFQ Request</h1>

      {poData.map((item, index) => (
        <div key={item._id} className="po-tile">
          <div className="po-tile-header">
            <div className='po-tile-header-view'>
              <p><strong>Material:</strong> {item.material} <br /></p>
             <p> <strong>Description:</strong> {item.description}</p>
            </div>
            <button onClick={() => toggleTile(index)} className="toggle-btn">
              {expandedTiles[index] ? '➖' : '➕'}
            </button>
          </div>

          {expandedTiles[index] && (
            <div className="po-tile-content">
            <div className='quantity-unit'>
              <p><strong>Total Quantity:</strong> {item.quantity}</p>
              <p><strong>Unit:</strong> {item.unit}</p>
            </div>
              <p><strong>Item ID:</strong> {item._id}</p>
              <p><strong>Cost Center:</strong> {item.costCenter}</p>
              <p><strong>Delivery Date:</strong> {new Date(item.deliveryDate).toLocaleDateString()}</p>

              {selectedVendors[index]?.map((vendor, vIdx) => (
                <div key={vendor.id} className="vendor-entry">
                  <div className="vendor-header">
                    <strong>Vendor {vIdx + 1}:</strong>
                    <button
                      className="delete-vendor-btn"
                      onClick={() => handleDeleteVendor(index, vIdx)}
                    >
                      🗑️ 
                    </button>
                  </div>
                  <p><strong>Name:</strong> {vendor.name}</p>
                  <p><strong>ID:</strong> {vendor.id}</p>

                <div className="form-group-detail-table-master">
                        {(splitLine[index]?.[vIdx]?.lines || []).map((line, lineIndex) => (
             <div  key={lineIndex} className="form-group-detail-table">                
  <div className="form-group">
   



    {/* --- Input Fields --- */}
    <div>
      <label><strong>Product Description:</strong></label>
      
      <input
        type="text"
        value={line.product || item.material}
        onChange={(e) =>
          handleVendorLineChange(index, vIdx, lineIndex, 'product', e.target.value)
        }
        className="form-input"
      />
    </div>
    <div>
      <label><strong>HSN/SAC:</strong></label>
      <input
        type="text"
        value={line.hsnSac}
        onChange={(e) =>
          handleVendorLineChange(index, vIdx, lineIndex, 'hsnSac', e.target.value)
        }
        className="form-input"
      />
    </div>
    <div>
      <label><strong>Quantity:</strong></label>
      <input
        type="number"
        value={line.quantity || item.quantity}
        onChange={(e) => {
          handleVendorLineChange(index, vIdx, lineIndex, 'quantity', e.target.value);
          handleVendorLineChange(index, vIdx, lineIndex, 'unit', item.unit);
        }}
        className="form-input"
      />
    </div>

    <div className="quantity-unit-vendor">
      <label><strong>Unit of Measurement:</strong></label>
      <input
        type="text"
        value={line.unit || item.unit}
        readOnly
        className="form-input"
      />
    </div>

    {/* <button
      type="button"
      className="add-vendor-btn"
      onClick={() => addTermsField(index, vIdx, lineIndex)}
    >
      Add Terms and Conditions
    </button> */}
 
 {/* <button
  type="button"
  className="add-vendor-btn"
  onClick={() => {
    const vendor = selectedVendors[index]?.[vIdx];
    if (!vendor) return;

    // Ensure structure exists
    addTermsField(index, vIdx, lineIndex); // this initializes empty terms if not already set

    // Open dialog for this vendor
    setSelectedVendorId(vendor.id);
    setOpenTermsDialogs((prev) => ({
      ...prev,
      [vendor.id]: true,
    }));
  }}
>
  Add Terms and Conditions
</button> */}


<button
  type="button"
  className="add-vendor-btn"
  onClick={() => {
    // ensure structure exists first
    addTermsField(index, vIdx, lineIndex);

    const key = `${index}|${vIdx}|${lineIndex}`;

    setSelectedVendorContext({ index, vIdx, lineIndex });
    setOpenTermsDialogs((prev) => ({
      ...prev,
      [key]: true,
    }));
  }}
>
  Add Terms & Conditions
</button>


    </div>

   
        {/* --- Terms Table (moved inside) --- */}
    <div>
   

{(termsDetails[index]?.[vIdx]?.lines?.[lineIndex]?.terms || []).length > 0 && (
  <div className="charges-container">
   
    <div className="charge-table">
    <table className="charges-table">
      <thead>
        {/* Header Row (h4 and Edit Button) */}
          <tr className="table-header-row">
            <th colSpan="4" className="table-heading-cell">
              <div className="table-heading-content">
                <h4>Line {lineIndex + 1} Terms and Conditions</h4>
                <button className="edit-btn">Edit</button>
              </div>
            </th>
          </tr>
        <tr>
          <th className="icon-column"></th>
          <th>Label</th>
        
          <th>Description</th>
        </tr>
      </thead>
      <tbody>
        {termsDetails[index]?.[vIdx]?.lines[lineIndex]?.terms.map((charge, chargeIndex) => (
          <tr key={chargeIndex}>
            <td className="icon-column">
              <button
                onClick={() => handleDeleteTerm(index, vIdx, lineIndex, chargeIndex)}
                className="delete-charge-btn"
              >
                ❌
              </button>
            </td>
            <td>
              <TextareaAutosize
                value={charge.label}
                onChange={(e) =>
                  updateTermField(index, vIdx, lineIndex, chargeIndex, 'label', e.target.value)
                }
                placeholder="Label"
                className="charge-input"
              />
            </td>
     
            <td>
              <TextareaAutosize
                value={charge.description}
                onChange={(e) =>
                  updateTermField(index, vIdx, lineIndex, chargeIndex, 'description', e.target.value)
                }
                placeholder="Description"
                className="charge-input"
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    </div>
  </div>
)}


    </div>


  </div>
))}







                  </div>


                     
                  
                
                </div>
              ))}
              <button
                className="add-vendor-btn"
                onClick={() => openVendorDialog(index)}
              >
                Add Vendor
              </button>

             
            </div>
          )}
        </div>
      ))}

      <button onClick={handleSubmit} className="submit-btn">
        Initiate RFQ
      </button>
    </div>

      {/* Vendor Selection Dialog */}
                {showVendorDialog && (
                <div 
                    className="vendor-dialog"
                    ref={dialogRef}
                    style={{ transform: 'translateX(-50%) translateY(-50%)', top: '50%' }}
                >

                    <button 
                    onClick={closeVendorDialog} 
                    className="close-dialog-btn top-right"
                    >
                        Done
                    </button>
                    <h2>Select Vendors</h2>
                    {message && <p className="message">{message}</p>}

                    {loading ? (
                    <p>Loading...</p>
                    ) : (
                    <div className="details-list-control">
                        <div className="list-control">
                        <div className="po-controls">
                            <button onClick={handleSelectAll}>Select All</button>
                        </div>

                        <div className="po-list">
                            {onboardedVendors.length === 0 ? (
                            <p>Loading..</p>
                            ) : (
                            onboardedVendors.map((item, idx) => (
                                <div
                                key={idx}
                                className={`po-item ${selectedItem === idx ? "active" : ""}`}
                                onClick={() => setSelectedItem(idx)}
                                >
                                <input
                                    type="checkbox"
                                    checked={selectedItems[currentTileIndex]?.includes(item.id) || false}


                                    onChange={() => {

                                        

                                        setSelectedItems((prev) => {
                                            const currentSelected = prev[currentTileIndex] || [];
                                            const alreadySelected = currentSelected.includes(idx);

                                            const updatedSelection = alreadySelected
                                            ? currentSelected.filter((i) => i !== idx)
                                            : [...currentSelected, idx];

                                            return {
                                            ...prev,
                                            [currentTileIndex]: updatedSelection,
                                            };
                                        });


                                        handleVendorCheckboxToggle(item);
                                        }}


                                    onClick={(e) => e.stopPropagation()}
                                />
                                <span className="po-item-text">
                                    Vendor#: {item.id} | {item.name}
                                </span>
                                </div>
                            ))
                            )}
                        </div>
                        </div>

                        <div className="po-details">
                        {selectedItem !== null ? (
                            renderVendorDetails(onboardedVendors[selectedItem])
                        ) : (
                            <p>Select an item to view details.</p>
                        )}
                        </div>
                    </div>
                    )}
                </div>
            )}

            {/* {selectedVendorId && (
  <AddTermsDialog
    open={openTermsDialogs[selectedVendorId] || false}
    onClose={() =>
      setOpenTermsDialogs((prev) => ({
        ...prev,
        [selectedVendorId]: false,
      }))
    }
    terms={
      // Flatten and extract from nested termsDetails
      termsDetails
        .flatMap((tile) => tile || [])
        .flatMap((vendor) => vendor?.lines || [])
        .flatMap((line) => line?.terms || [])
        .filter((t) => !!t)

    }
 
    setTerms={(updatedTerms) => {
      // You still need to assign back into termsDetails
      setTermsDetails((prev) => {
        const updated = [...prev];
        updated.forEach((tile) => {
          tile?.forEach((vendor) => {
            vendor?.lines?.forEach((line) => {
              if (line?.terms) {
                line.terms = updatedTerms;
              }
            });
          });
        });
        return updated;
      });
    }}
  />
)} */}


{selectedVendorContext && (() => {
  const { index, vIdx, lineIndex } = selectedVendorContext;
  const dialogKey = `${index}|${vIdx}|${lineIndex}`;

  return (
    <AddTermsDialog
      open={openTermsDialogs[dialogKey] || false}
      onClose={() =>
        setOpenTermsDialogs((prev) => ({
          ...prev,
          [dialogKey]: false,
        }))
      }
      terms={
        termsDetails?.[index]?.[vIdx]?.lines?.[lineIndex]?.terms || []
      }
      setTerms={(updatedTerms) =>
        setTermsDetails((prev) => {
          const updated = [...prev];
          if (
            updated?.[index]?.[vIdx]?.lines?.[lineIndex]
          ) {
            updated[index][vIdx].lines[lineIndex].terms = updatedTerms;
          }
          return updated;
        })
      }
    />
  );
})()}

      


    </div>
  );
};



export default PORequestPage;
