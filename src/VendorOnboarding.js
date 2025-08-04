import React, { useState, useEffect } from "react";
// import { useNavigate, useLocation } from "react-router-dom";
import './VendorOnboarding.css';
import * as XLSX from "xlsx";

const getBlankVendor = () => ({
  vendorName: '',
  vendorType: '',
  gstNumber: '',
  panNumber: '',
  email: '',
  phone: '',
  contacts: [{ name: '', email: '', phone: '', designation: '' }],
  bankAccounts: [{ bankName: '', accountNumber: '', ifscCode: '', accountType: '' }]
});

// const VendorOnboardingForm = (goToPreviewVendor, setVendorData, vendorData) => {
  const VendorOnboardingForm = ({ goToPreviewVendor, setVendorData, vendorData }) => {

  // const navigate = useNavigate();
  //  const location = useLocation();
  const [vendors, setVendors] = useState([getBlankVendor()]);


  const [showDialog, setShowDialog] = useState(false);
//   const [excelFiles, setExcelFile] = useState(null); // ✅ Uploaded file state

const [excelFiles, setExcelFiles] = useState([]);


  const handleChange = (e, vendorIndex, section, sectionIndex, field) => {
    const updatedVendors = [...vendors];
    if (section) {
      updatedVendors[vendorIndex][section][sectionIndex][field] = e.target.value;
    } else {
      updatedVendors[vendorIndex][e.target.name] = e.target.value;
    }
    setVendors(updatedVendors);
  };

  useEffect(() => {
  if (vendorData) {
    const restoredVendors = vendorData.formattedVendors.map((vendor) => ({
      vendorName: vendor.vendorName || '',
      vendorType: vendor.vendorType || '',
      gstNumber: vendor.gstNumber || '',
      panNumber: vendor.panNumber || '',
      contacts: vendor.contacts?.map((contact) => ({
        name: contact.name || '',
        email: contact.email || '',
        phone: contact.phone || '',
        designation: contact.designation || '',
      })) || [],
      bankAccounts: vendor.bankAccounts?.map((bank) => ({
        bankName: bank.bankName || '',
        accountNumber: bank.accountNumber || '',
        ifscCode: bank.ifscCode || '',
        accountType: bank.accountType || '',
      })) || [],
    }));

    setVendors(restoredVendors);

    // Optional: If you're working on one vendor at a time
    // setVendorData(restoredVendors[0]);
    // setContacts(restoredVendors[0].contacts || []);
    // setBankAccounts(restoredVendors[0].bankAccounts || []);
  }
}, [vendorData]);


  const addVendor = () => {
    setVendors([...vendors, getBlankVendor()]);
  };

  const removeVendor = (index) => {
    if (vendors.length > 1) {
      const updated = vendors.filter((_, i) => i !== index);
      setVendors(updated);
    }
  };

  const addSectionItem = (vendorIndex, section) => {
    const blankItem = section === 'contacts'
      ? { name: '', email: '', phone: '', designation: '' }
      : { bankName: '', accountNumber: '', ifscCode: '', accountType: '' };

    const updatedVendors = [...vendors];
    updatedVendors[vendorIndex][section].push(blankItem);
    setVendors(updatedVendors);
  };

  const removeSectionItem = (vendorIndex, section, itemIndex) => {
    const updatedVendors = [...vendors];
    updatedVendors[vendorIndex][section].splice(itemIndex, 1);
    setVendors(updatedVendors);
  };

    const handleVendorPreview = (e) => {
  e.preventDefault();

  const formattedVendors = vendors.map((vendor, index) => ({
    vendorNumber: `Vendor-${index + 1}`,
    vendorName: vendor.vendorName?.trim() || "",
    vendorType: vendor.vendorType?.trim() || "",
    gstNumber: vendor.gstNumber?.trim() || "",
    panNumber: vendor.panNumber?.trim() || "",
    // email: vendor.email?.trim() || "",
    // phone: vendor.phone?.trim() || "",
    contacts: vendor.contacts?.map((contact) => ({
      name: contact.name?.trim() || "",
      email: contact.email?.trim() || "",
      phone: contact.phone?.trim() || "",
      designation: contact.designation?.trim() || "",
    })) || [],
    bankAccounts: vendor.bankAccounts?.map((bank) => ({
      bankName: bank.bankName?.trim() || "",
      accountNumber: bank.accountNumber?.trim() || "",
      ifscCode: bank.ifscCode?.trim() || "",
      accountType: bank.accountType?.trim() || "",
    })) || [],
  }));
  //console.log("formattedVendors", formattedVendors);
  // navigate("/PreviewVendor", { state: { formattedVendors } });

  setVendorData({formattedVendors});
goToPreviewVendor();

};
//   const handleExcelChange = (e) => {
//     setExcelFile(e.target.files[0]);
//   };

const handleExcelChange = (e) => {
  setExcelFiles(Array.from(e.target.files));
};

    const handleDownloadSample = () => {
  window.electronAPI.downloadSampleExcel();
    };


//     const handleExcelSubmit = () => {
//   if (!excelFiles || excelFiles.length === 0) {
//     alert("Please upload one or more Excel files.");
//     return;
//   }

//   const skippedSheets = [];
//   const allParsedVendors = [];

//   const requiredKeyFields = [
//     "vendorname",
//     "vendortype",
//     "gstnumber",
//     "pannumber",
//     "email",
//     "phone",
//   ];

//   const requiredContactFields = ["name", "email", "phone", "designation"];
//   const requiredBankFields = [
//     "bankname",
//     "accountnumber",
//     "ifsccode",
//     "accounttype",
//   ];

//   const processFile = (file, resolve) => {
//     const reader = new FileReader();

//     reader.onload = (e) => {
//       try {
//         const data = new Uint8Array(e.target.result);
//         const workbook = XLSX.read(data, { type: "array" });

//         workbook.SheetNames.forEach((sheetName) => {
//           const sheet = workbook.Sheets[sheetName];
//           const raw = XLSX.utils.sheet_to_json(sheet, {
//             header: 1,
//             defval: "",
//             blankrows: false,
//           });
//           console.log(`🔍 Parsing Sheet: ${file.name} > ${sheetName}`);

//           if (!raw || raw.length === 0) {
//             console.log(`❌ Empty sheet: ${sheetName}`);
//             skippedSheets.push(`${file.name} - ${sheetName} (Empty Sheet)`);
//             return;
//           }

//           const vendor = {};
//           let i = 0;
//           const keyFieldsMap = {};

//           // Parse key-value pairs
//           while (i < raw.length && raw[i][0] && raw[i].length === 2) {
//             const key = raw[i][0].toString().toLowerCase().replace(/\s+/g, "");
//             const value = raw[i][1];
//             keyFieldsMap[key] = value;
//             i++;
//           }

//           const hasMissingKeyFields = requiredKeyFields.some(
//             (key) =>
//               !keyFieldsMap[key] ||
//               keyFieldsMap[key].toString().trim().length === 0
//           );

//           if (hasMissingKeyFields) {
//             skippedSheets.push(`${file.name} - ${sheetName} (Missing Key Field)`);
//             return;
//           }

//           vendor.vendorName = keyFieldsMap["vendorname"].trim();
//           vendor.vendorType = keyFieldsMap["vendortype"].trim();
//           vendor.gstNumber = keyFieldsMap["gstnumber"].trim();
//           vendor.panNumber = keyFieldsMap["pannumber"].trim();
//           vendor.email = keyFieldsMap["email"].trim();
//           vendor.phone = keyFieldsMap["phone"].trim();

//           // Validate Contact Persons header
//           if (
//             !raw[i] ||
//             raw[i][0]?.toString().toLowerCase().trim() !== "contact persons"
//           ) {
//             skippedSheets.push(`${file.name} - ${sheetName} (Missing Contact Section)`);
//             return;
//           }

//           i++;
//           const contactHeaders = raw[i].map((h) =>
//             h.toString().toLowerCase().replace(/\s+/g, "")
//           );
//           i++;
//           const contacts = [];

//           while (i < raw.length && raw[i][0]) {
//             const row = raw[i];
//             if (
//               row[0].toString().toLowerCase().trim() === "bank accounts"
//             )
//               break;

//             const contact = {};
//             contactHeaders.forEach((header, idx) => {
//               contact[header] = row[idx] || "";
//             });

//             const hasMissingContactField = requiredContactFields.some(
//               (field) => !contact[field] || contact[field].toString().trim() === ""
//             );

//             if (hasMissingContactField) {
//               skippedSheets.push(`${file.name} - ${sheetName} (Incomplete Contact Row)`);
//               return;
//             }

//             contacts.push({
//               name: contact.name.trim(),
//               email: contact.email.trim(),
//               phone: contact.phone.trim(),
//               designation: contact.designation.trim(),
//             });

//             i++;
//           }

//           if (contacts.length === 0) {
//             skippedSheets.push(`${file.name} - ${sheetName} (No Contact Rows)`);
//             return;
//           }

//           // Validate Bank Accounts header
//           if (
//             !raw[i] ||
//             raw[i][0]?.toString().toLowerCase().trim() !== "bank accounts"
//           ) {
//             skippedSheets.push(`${file.name} - ${sheetName} (Missing Bank Section)`);
//             return;
//           }

//           i++;
//           const bankHeaders = raw[i].map((h) =>
//             h.toString().toLowerCase().replace(/\s+/g, "")
//           );
//           i++;
//           const bankAccounts = [];

//           while (i < raw.length && raw[i][0]) {
//             const row = raw[i];
//             const bank = {};
//             bankHeaders.forEach((header, idx) => {
//               bank[header] = row[idx] || "";
//             });

//             const hasMissingBankField = requiredBankFields.some(
//               (field) => !bank[field] || bank[field].toString().trim() === ""
//             );

//             if (hasMissingBankField) {
//               skippedSheets.push(`${file.name} - ${sheetName} (Incomplete Bank Row)`);
//               return;
//             }

//             bankAccounts.push({
//               bankName: bank.bankname.trim(),
//               accountNumber: bank.accountnumber.trim(),
//               ifscCode: bank.ifsccode.trim(),
//               accountType: bank.accounttype.trim(),
//             });

//             i++;
//           }

//           if (bankAccounts.length === 0) {
//             skippedSheets.push(`${file.name} - ${sheetName} (No Bank Rows)`);
//             return;
//           }

//           vendor.contacts = contacts;
//           vendor.bankAccounts = bankAccounts;

//           allParsedVendors.push(vendor);
//         });

//         resolve();
//       } catch (err) {
//         console.error(`Error processing ${file.name}:`, err);
//         skippedSheets.push(`${file.name} - ALL SHEETS`);
//         resolve();
//       }
//     };

//     reader.readAsArrayBuffer(file);
//   };

//   const promises = Array.from(excelFiles).map(
//     (file) => new Promise((resolve) => processFile(file, resolve))
//   );

//   Promise.all(promises).then(() => {
//     if (skippedSheets.length > 0) {
//       alert(
//         `⚠️ Some sheets were skipped due to validation errors:\n\n${skippedSheets.join(
//           "\n"
//         )}`
//       );
//     }

//     if (allParsedVendors.length > 0) {
//       navigate("/PreviewVendor", {
//         state: {
//           vendors: allParsedVendors,
//         },
//       });
//     } else {
//         console.log("skipped sheets",skippedSheets);
//       alert("❌ No valid vendors found in uploaded files.");
//     }

//     setExcelFile(null);
//     setShowDialog(false);
//   });
//     };

// const handleExcelSubmit = () => {
//   if (!excelFiles || excelFiles.length === 0) {
//     alert("Please upload one or more Excel files.");
//     return;
//   }

//   const skippedSheets = [];
//   const allParsedVendors = [];

//   const requiredKeyFields = ["vendorname", "vendortype", "gstnumber", "pannumber", "email", "phone"];
//   const requiredContactFields = ["name", "email", "phone", "designation"];
//   const requiredBankFields = ["bankname", "accountnumber", "ifsccode", "accounttype"];

//   const processFile = (file) => {
//     return new Promise((resolve) => {
//       const reader = new FileReader();
//       console.log("i entere processfile", reader);

//       reader.onload = (e) => {
//         try {
//           const data = new Uint8Array(e.target.result);
//           const workbook = XLSX.read(data, { type: "array" });
//           console.log("data", data);
//           console.log("workbook", workbook);

//           workbook.SheetNames.forEach((sheetName) => {
//             console.log(`📄 Processing File: ${file.name}, Sheet: ${sheetName}`);

//             const sheet = workbook.Sheets[sheetName];
//             const raw = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "", blankrows: false });

//             if (!raw || raw.length === 0) {
//               skippedSheets.push(`${file.name} - ${sheetName} (Empty Sheet)`);
//               return;
//             }

//             const vendor = {};
//             const keyFieldsMap = {};
//             let i = 0;

//             // Parse Key-Value Pairs
//             while (i < raw.length && raw[i][0] && raw[i].length === 2) {
//               const key = raw[i][0].toString().toLowerCase().replace(/\s+/g, "");
//               const value = raw[i][1];
//               keyFieldsMap[key] = value;
//               i++;
//             }

//             const missingKey = requiredKeyFields.some(
//               (key) => !keyFieldsMap[key] || keyFieldsMap[key].toString().trim() === ""
//             );
//             if (missingKey) {
//               skippedSheets.push(`${file.name} - ${sheetName} (Missing Key Field)`);
//               return;
//             }

//             vendor.vendorName = keyFieldsMap["vendorname"].trim();
//             vendor.vendorType = keyFieldsMap["vendortype"].trim();
//             vendor.gstNumber = keyFieldsMap["gstnumber"].trim();
//             vendor.panNumber = keyFieldsMap["pannumber"].trim();
//             vendor.email = keyFieldsMap["email"].trim();
//             vendor.phone = keyFieldsMap["phone"].trim();

//             // Check for Contact Persons section
//             if (!raw[i] || raw[i][0]?.toString().toLowerCase().trim() !== "contact persons") {
//               skippedSheets.push(`${file.name} - ${sheetName} (Missing Contact Section)`);
//               return;
//             }

//             i++;
//             const contactHeaders = raw[i].map((h) => h.toString().toLowerCase().replace(/\s+/g, ""));
//             i++;
//             const contacts = [];

//             while (i < raw.length && raw[i][0]) {
//               const row = raw[i];
//               if (row[0].toString().toLowerCase().trim() === "bank accounts") break;

//               const contact = {};
//               contactHeaders.forEach((header, idx) => {
//                 contact[header] = row[idx] || "";
//               });

//               const missingContact = requiredContactFields.some(
//                 (field) => !contact[field] || contact[field].toString().trim() === ""
//               );
//               if (missingContact) {
//                 skippedSheets.push(`${file.name} - ${sheetName} (Incomplete Contact Row)`);
//                 return;
//               }

//               contacts.push({
//                 name: contact.name.trim(),
//                 email: contact.email.trim(),
//                 phone: contact.phone.trim(),
//                 designation: contact.designation.trim(),
//               });

//               i++;
//             }

//             if (contacts.length === 0) {
//               skippedSheets.push(`${file.name} - ${sheetName} (No Contact Rows)`);
//               return;
//             }

//             // Check for Bank Accounts section
//             if (!raw[i] || raw[i][0]?.toString().toLowerCase().trim() !== "bank accounts") {
//               skippedSheets.push(`${file.name} - ${sheetName} (Missing Bank Section)`);
//               return;
//             }

//             i++;
//             const bankHeaders = raw[i].map((h) => h.toString().toLowerCase().replace(/\s+/g, ""));
//             i++;
//             const bankAccounts = [];

//             while (i < raw.length && raw[i][0]) {
//               const row = raw[i];
//               const bank = {};
//               bankHeaders.forEach((header, idx) => {
//                 bank[header] = row[idx] || "";
//               });

//               const missingBank = requiredBankFields.some(
//                 (field) => !bank[field] || bank[field].toString().trim() === ""
//               );
//               if (missingBank) {
//                 skippedSheets.push(`${file.name} - ${sheetName} (Incomplete Bank Row)`);
//                 return;
//               }

//               bankAccounts.push({
//                 bankName: bank.bankname.trim(),
//                 accountNumber: bank.accountnumber.trim(),
//                 ifscCode: bank.ifsccode.trim(),
//                 accountType: bank.accounttype.trim(),
//               });

//               i++;
//             }

//             if (bankAccounts.length === 0) {
//               skippedSheets.push(`${file.name} - ${sheetName} (No Bank Rows)`);
//               return;
//             }

//             vendor.contacts = contacts;
//             vendor.bankAccounts = bankAccounts;
//             console.log("✅ Parsed Vendor:", vendor);

//             allParsedVendors.push(vendor);
//             console.log("🧾 Final Parsed Vendors:", allParsedVendors);

//           });

//           resolve(); // ✅ Resolve after all sheets processed
//         } catch (err) {
//           console.error(`❌ Error processing ${file.name}:`, err);
//           skippedSheets.push(`${file.name} - ALL SHEETS`);
//           resolve();
//         }
//       };

//       reader.readAsArrayBuffer(file);
//     });
//   };

//   // Run all file processing promises
//   Promise.all(Array.from(excelFiles).map((file) => processFile(file))).then(() => {
//     console.log("✅ Finished processing all files.");
//     console.log("🛑 Skipped sheets:", skippedSheets);

//     if (skippedSheets.length > 0) {
//       alert(`⚠️ Some sheets were skipped due to validation errors:\n\n${skippedSheets.join("\n")}`);
//     }

//     if (allParsedVendors.length > 0) {
//       navigate("/PreviewVendor", { state: { vendors: allParsedVendors } });
//     } else {
//       alert("❌ No valid vendors found in uploaded files.");
//     }

//     setExcelFile(null);
//     setShowDialog(false);
//   });
// };

const handleExcelSubmit = () => {
  if (!excelFiles || excelFiles.length === 0) {
    alert("Please upload one or more Excel files.");
    return;
  }

  const skippedSheets = [];
  const allParsedVendors = [];

//   const requiredKeyFields = ["vendorname", "vendortype", "gstnumber", "pannumber", "email", "phone"];
  const requiredKeyFields = ["vendorname", "vendortype", "gstnumber", "pannumber"];
  const requiredContactFields = ["name", "email", "phone", "designation"];
  const requiredBankFields = ["bankname", "accountnumber", "ifsccode", "accounttype"];

  const processFile = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
    //   console.log("📥 Reading file:", file.name);

      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: "array" });
        //   console.log("📊 Workbook loaded:", workbook);

          workbook.SheetNames.forEach((sheetName) => {
            // console.log(`📄 Processing File: ${file.name}, Sheet: ${sheetName}`);

            const sheet = workbook.Sheets[sheetName];
            // const raw = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "", blankrows: false });
            const raw = XLSX.utils.sheet_to_json(sheet, { header: 1, blankrows: false });
            // console.log("raw fields", raw);

            if (!raw || raw.length === 0) {
              skippedSheets.push(`${file.name} - ${sheetName} (Empty Sheet)`);
              return;
            }

            const vendor = {};
            const keyFieldsMap = {};
            let i = 0;

            // Parse Key-Value Pairs
            while (typeof raw[i][1] !== "undefined") {
                // console.log("i entered in while loop");
              const key = raw[i][0].toString().toLowerCase().replace(/\s+/g, "");
              const value = raw[i][1];
              keyFieldsMap[key] = value;
              i++;
            }

            const missingKey = requiredKeyFields.some(
              (key) => !keyFieldsMap[key] || keyFieldsMap[key].toString().trim() === ""
            );
            if (missingKey) {
                // console.log("key_field_map", keyFieldsMap);
              skippedSheets.push(`${file.name} - ${sheetName} (Missing Key Field)`);
              return;
            }

            vendor.vendorName = keyFieldsMap["vendorname"].trim();
            vendor.vendorType = keyFieldsMap["vendortype"].trim();
            vendor.gstNumber = keyFieldsMap["gstnumber"].trim();
            vendor.panNumber = keyFieldsMap["pannumber"].trim();
            // vendor.email = keyFieldsMap["email"].trim();
            // vendor.phone = keyFieldsMap["phone"].trim();

            // Check for Contact Persons section
            if (!raw[i] || raw[i][0]?.toString().toLowerCase().trim() !== "contact person(s)") {
              skippedSheets.push(`${file.name} - ${sheetName} (Missing Contact Section)`);
              return;
            }

            i++;
            const contactHeaders = raw[i].map((h) => h.toString().toLowerCase().replace(/\s+/g, ""));
            //console.log("contactheader", contactHeaders);
            i++;
            const contacts = [];

            while (i < raw.length && raw[i][1]) {
              const row = raw[i];
              if (row[0].toString().toLowerCase().trim() === "bank accounts") break;

              const contact = {};
              contactHeaders.forEach((header, idx) => {
                contact[header] = row[idx] || "";
                
              });

              const missingContact = requiredContactFields.some(
                (field) => !contact[field] || contact[field].toString().trim() === ""
              );
              console.log("contact", contact)
              if (missingContact) {
               //console.log("contact", missingContact);
                skippedSheets.push(`${file.name} - ${sheetName} (Incomplete Contact Row)`);
                return;
              }

              contacts.push({
                name: contact.name.trim(),
                email: contact.email.trim(),
                phone: contact.phone.trim(),
                designation: contact.designation.trim(),
              });

              i++;
            }

            if (contacts.length === 0) {
              skippedSheets.push(`${file.name} - ${sheetName} (No Contact Rows)`);
              return;
            }

            // Check for Bank Accounts section
            if (!raw[i] || raw[i][0]?.toString().toLowerCase().trim() !== "bank account(s)") {
              skippedSheets.push(`${file.name} - ${sheetName} (Missing Bank Section)`);
              return;
            }

            i++;
            const bankHeaders = raw[i].map((h) => h.toString().toLowerCase().replace(/\s+/g, ""));
            i++;
            const bankAccounts = [];

            while (i < raw.length && raw[i][0]) {
              const row = raw[i];
              const bank = {};
              bankHeaders.forEach((header, idx) => {
                bank[header] = row[idx] || "";
              });

              const missingBank = requiredBankFields.some(
                (field) => !bank[field] || bank[field].toString().trim() === ""
              );
              if (missingBank) {
                skippedSheets.push(`${file.name} - ${sheetName} (Incomplete Bank Row)`);
                return;
              }

              bankAccounts.push({
                bankName: bank.bankname.trim(),
                accountNumber: bank.accountnumber.trim(),
                ifscCode: bank.ifsccode.trim(),
                accountType: bank.accounttype.trim(),
              });

              i++;
            }

            if (bankAccounts.length === 0) {
              skippedSheets.push(`${file.name} - ${sheetName} (No Bank Rows)`);
              return;
            }

            vendor.contacts = contacts;
            vendor.bankAccounts = bankAccounts;

            allParsedVendors.push(vendor);
            console.log("✅ Parsed Vendor:", vendor);
          });

          resolve();
        } catch (err) {
          console.error(`❌ Error processing ${file.name}:`, err);
          skippedSheets.push(`${file.name} - ALL SHEETS`);
          resolve();
        }
      };

      reader.readAsArrayBuffer(file);
    });
  };

  // Run all file processing promises
  Promise.all(excelFiles.map((file) => processFile(file))).then(() => {
    console.log("✅ Finished processing all files.");
    console.log("🛑 Skipped sheets:", skippedSheets);
    //console.log("all parsed vendors:", allParsedVendors);

    if (skippedSheets.length > 0) {
      alert(`⚠️ Some sheets were skipped due to validation errors:\n\n${skippedSheets.join("\n")}`);
    }

    if (allParsedVendors.length > 0) {
            //console.log("all parsed vendors:", allParsedVendors);

    //   navigate("/PreviewVendor", { state: { vendors: allParsedVendors } });

    // Step 1: Transform allParsedVendors to formattedItems
        const formattedVendors = allParsedVendors.map((vendor) => ({
        vendorName: vendor.vendorName,
        vendorType: vendor.vendorType,
        gstNumber: vendor.gstNumber,
        panNumber: vendor.panNumber,
        email: vendor.email,
        phone: vendor.phone,
        contacts: vendor.contacts.map((c) => ({
            name: c.name,
            email: c.email,
            phone: c.phone,
            designation: c.designation,
        })),
        bankAccounts: vendor.bankAccounts.map((b) => ({
            bankName: b.bankName,
            accountNumber: b.accountNumber,
            ifscCode: b.ifscCode,
            accountType: b.accountType,
        })),
        }));
        //console.log("formatteditems121:", formattedItems);
        // Step 2: Navigate to preview page with formattedItems
        //navigate("/PreviewVendor", { state: { vendors: formattedVendors } });

         //navigate("/PreviewVendor", { state: { formattedVendors } });

         setVendorData({formattedVendors});
          goToPreviewVendor();


    } else {
      alert("❌ No valid vendors found in uploaded files.");
    }

    setExcelFiles([]); // Clear uploaded files
    setShowDialog(false);
  });
};


  // return (
  //   <>
  //     <div className={`create-pr-wrapper ${showDialog ? "blurred" : ""}`}>
  //       <div className="top-right-home">
  //         {/* <button className="home-button" onClick={() => navigate("/protected")}>🏠 Home</button> */}
  //         <button onClick={() => setShowDialog(true)}>📤 Upload Excel</button>
  //       </div>

  //       <form onSubmit={handleVendorPreview} className="vendor-form">
  //         {vendors.map((vendor, index) => (
  //           <div key={index} className="vendor-box">
  //             <div className="vendor-header">
  //               <h2 className="form-title">Vendor-{index + 1}</h2>
  //               {vendors.length > 1 && (
  //                 <button type="button" className="delete-vendor-btn" onClick={() => removeVendor(index)}>🗑</button>
  //               )}
  //             </div>

  //             <div className="form-grid">
  //               <input type="text" name="vendorName" placeholder="Vendor Name" value={vendor.vendorName} onChange={(e) => handleChange(e, index)} className="form-input" required />
  //               <input type="text" name="vendorType" placeholder="Vendor Type" value={vendor.vendorType} onChange={(e) => handleChange(e, index)} className="form-input" required />
  //               <input type="text" name="gstNumber" placeholder="GST Number" value={vendor.gstNumber} onChange={(e) => handleChange(e, index)} className="form-input" />
  //               <input type="text" name="panNumber" placeholder="PAN Number" value={vendor.panNumber} onChange={(e) => handleChange(e, index)} className="form-input" />
  //             </div>

  //             <div className="section">
  //               <h3 className="section-title">Contact Persons</h3>
  //               {vendor.contacts.map((contact, cIndex) => (
  //                 <div key={cIndex} className="section-grid">
  //                   <input type="text" placeholder="Name" value={contact.name} onChange={(e) => handleChange(e, index, 'contacts', cIndex, 'name')} className="form-input" required />
  //                   <input type="email" placeholder="Email" value={contact.email} onChange={(e) => handleChange(e, index, 'contacts', cIndex, 'email')} className="form-input" required />
  //                   <input type="tel" placeholder="Phone" value={contact.phone} onChange={(e) => handleChange(e, index, 'contacts', cIndex, 'phone')} className="form-input" required />
  //                   <input type="text" placeholder="Designation" value={contact.designation} onChange={(e) => handleChange(e, index, 'contacts', cIndex, 'designation')} className="form-input" />
  //                   {vendor.contacts.length > 1 && (
  //                     <button type="button" className="delete-button" onClick={() => removeSectionItem(index, 'contacts', cIndex)}>❌</button>
  //                   )}
  //                 </div>
  //               ))}
  //               <button type="button" className="add-button" onClick={() => addSectionItem(index, 'contacts')}>+ Add Contact</button>
  //             </div>

  //             <div className="section">
  //               <h3 className="section-title">Bank Details</h3>
  //               {vendor.bankAccounts.map((bank, bIndex) => (
  //                 <div key={bIndex} className="section-grid">
  //                   <input type="text" placeholder="Bank Name" value={bank.bankName} onChange={(e) => handleChange(e, index, 'bankAccounts', bIndex, 'bankName')} className="form-input" required />
  //                   <input type="text" placeholder="Account Number" value={bank.accountNumber} onChange={(e) => handleChange(e, index, 'bankAccounts', bIndex, 'accountNumber')} className="form-input" required />
  //                   <input type="text" placeholder="IFSC Code" value={bank.ifscCode} onChange={(e) => handleChange(e, index, 'bankAccounts', bIndex, 'ifscCode')} className="form-input" required />
  //                   <input type="text" placeholder="Account Type" value={bank.accountType} onChange={(e) => handleChange(e, index, 'bankAccounts', bIndex, 'accountType')} className="form-input" required />
  //                   {vendor.bankAccounts.length > 1 && (
  //                     <button type="button" className="delete-button" onClick={() => removeSectionItem(index, 'bankAccounts', bIndex)}>❌</button>
  //                   )}
  //                 </div>
  //               ))}
  //               <button type="button" className="add-button" onClick={() => addSectionItem(index, 'bankAccounts')}>+ Add Bank Account</button>
  //             </div>
  //           </div>
  //         ))}

  //         <div className="form-actions">
  //           <button type="button" className="add-button" onClick={addVendor}>➕ Add Vendor</button>
  //           <button type="submit" className="submit-button">✅ Preview</button>
  //         </div>
  //       </form>

  return (
  <>
    <div className={`create-pr-wrapper ${showDialog ? "blurred" : ""}`}>
      <div className="top-right-home">
        <button onClick={() => setShowDialog(true)}>📤 Upload Excel</button>
      </div>

      <form onSubmit={handleVendorPreview} className="vendor-form">
        {vendors.map((vendor, index) => (
          <div key={index} className="vendor-box">
            <div className="vendor-header">
              <h2 className="form-title">Vendor-{index + 1}</h2>
              {vendors.length > 1 && (
                <button
                  type="button"
                  className="delete-vendor-btn"
                  onClick={() => removeVendor(index)}
                >
                  🗑
                </button>
              )}
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label className="form-label">Vendor Name</label>
                <input
                  type="text"
                  name="vendorName"
                  value={vendor.vendorName}
                  onChange={(e) => handleChange(e, index)}
                  className="form-input"
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label">Vendor Type</label>
                <input
                  type="text"
                  name="vendorType"
                  value={vendor.vendorType}
                  onChange={(e) => handleChange(e, index)}
                  className="form-input"
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label">GST Number</label>
                <input
                  type="text"
                  name="gstNumber"
                  value={vendor.gstNumber}
                  onChange={(e) => handleChange(e, index)}
                  className="form-input"
                />
              </div>

              <div className="form-field">
                <label className="form-label">PAN Number</label>
                <input
                  type="text"
                  name="panNumber"
                  value={vendor.panNumber}
                  onChange={(e) => handleChange(e, index)}
                  className="form-input"
                />
              </div>
            </div>

            {/* Contacts Section */}






            {/* <div className="section">
              <h3 className="section-title">Contact Persons</h3>
              {vendor.contacts.map((contact, cIndex) => (
                <div key={cIndex} className="section-grid">
                  <div className="section-field">
                    <label className="form-label">Name</label>
                    <input
                      type="text"
                      value={contact.name}
                      onChange={(e) =>
                        handleChange(e, index, 'contacts', cIndex, 'name')
                      }
                      className="form-input"
                      required
                    />
                  </div>

                  <div className="section-field">
                    <label className="form-label">Email</label>
                    <input
                      type="email"
                      value={contact.email}
                      onChange={(e) =>
                        handleChange(e, index, 'contacts', cIndex, 'email')
                      }
                      className="form-input"
                      required
                    />
                  </div>

                  <div className="section-field">
                    <label className="form-label">Phone</label>
                    <input
                      type="tel"
                      value={contact.phone}
                      onChange={(e) =>
                        handleChange(e, index, 'contacts', cIndex, 'phone')
                      }
                      className="form-input"
                      required
                    />
                  </div>

                  <div className="section-field">
                    <label className="form-label">Designation</label>
                    <input
                      type="text"
                      value={contact.designation}
                      onChange={(e) =>
                        handleChange(e, index, 'contacts', cIndex, 'designation')
                      }
                      className="form-input"
                    />
                  </div>

                  {vendor.contacts.length > 1 && (
                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => removeSectionItem(index, 'contacts', cIndex)}
                    >
                      ❌
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                className="add-button"
                onClick={() => addSectionItem(index, 'contacts')}
              >
                + Add Contact
              </button>
            </div>

           
            <div className="section">
              <h3 className="section-title">Bank Details</h3>
              {vendor.bankAccounts.map((bank, bIndex) => (
                <div key={bIndex} className="section-grid">
                  <div className="section-field">
                    <label className="form-label">Bank Name</label>
                    <input
                      type="text"
                      value={bank.bankName}
                      onChange={(e) =>
                        handleChange(e, index, 'bankAccounts', bIndex, 'bankName')
                      }
                      className="form-input"
                      required
                    />
                  </div>

                  <div className="section-field">
                    <label className="form-label">Account Number</label>
                    <input
                      type="text"
                      value={bank.accountNumber}
                      onChange={(e) =>
                        handleChange(
                          e,
                          index,
                          'bankAccounts',
                          bIndex,
                          'accountNumber'
                        )
                      }
                      className="form-input"
                      required
                    />
                  </div>

                  <div className="section-field">
                    <label className="form-label">IFSC Code</label>
                    <input
                      type="text"
                      value={bank.ifscCode}
                      onChange={(e) =>
                        handleChange(e, index, 'bankAccounts', bIndex, 'ifscCode')
                      }
                      className="form-input"
                      required
                    />
                  </div>

                  <div className="section-field">
                    <label className="form-label">Account Type</label>
                    <input
                      type="text"
                      value={bank.accountType}
                      onChange={(e) =>
                        handleChange(
                          e,
                          index,
                          'bankAccounts',
                          bIndex,
                          'accountType'
                        )
                      }
                      className="form-input"
                      required
                    />
                  </div>

                  {vendor.bankAccounts.length > 1 && (
                    <button
                      type="button"
                      className="delete-button"
                      onClick={() =>
                        removeSectionItem(index, 'bankAccounts', bIndex)
                      }
                    >
                      ❌
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                className="add-button"
                onClick={() => addSectionItem(index, 'bankAccounts')}
              >
                + Add Bank Account
              </button>
            </div> */}



            <div className="section">
  <h3 className="section-title">Contact Persons</h3>
  {vendor.contacts.map((contact, cIndex) => (
    <div key={cIndex} className="item-box">
      <h4 className="item-title">Contact Person {cIndex + 1}</h4>
      
      <div className="section-grid">
        <div className="section-field">
          <label className="form-label">Name</label>
          <input
            type="text"
            value={contact.name}
            onChange={(e) => handleChange(e, index, 'contacts', cIndex, 'name')}
            className="form-input"
            required
          />
        </div>

        <div className="section-field">
          <label className="form-label">Email</label>
          <input
            type="email"
            value={contact.email}
            onChange={(e) => handleChange(e, index, 'contacts', cIndex, 'email')}
            className="form-input"
            required
          />
        </div>

        <div className="section-field">
          <label className="form-label">Phone</label>
          <input
            type="tel"
            value={contact.phone}
            onChange={(e) => handleChange(e, index, 'contacts', cIndex, 'phone')}
            className="form-input"
            required
          />
        </div>

        <div className="section-field">
          <label className="form-label">Designation</label>
          <input
            type="text"
            value={contact.designation}
            onChange={(e) => handleChange(e, index, 'contacts', cIndex, 'designation')}
            className="form-input"
          />
        </div>

        {vendor.contacts.length > 1 && (
          <button
            type="button"
            className="delete-button"
            onClick={() => removeSectionItem(index, 'contacts', cIndex)}
          >
            DELETE❌
          </button>
        )}
      </div>
    </div>
  ))}

  <button
    type="button"
    className="add-button"
    onClick={() => addSectionItem(index, 'contacts')}
  >
    + Add Contact
  </button>
</div>

<div className="section">
  <h3 className="section-title">Bank Details</h3>
  {vendor.bankAccounts.map((bank, bIndex) => (
    <div key={bIndex} className="item-box">
      <h4 className="item-title">Bank Account {bIndex + 1}</h4>

      <div className="section-grid">
        <div className="section-field">
          <label className="form-label">Bank Name</label>
          <input
            type="text"
            value={bank.bankName}
            onChange={(e) => handleChange(e, index, 'bankAccounts', bIndex, 'bankName')}
            className="form-input"
            required
          />
        </div>

        <div className="section-field">
          <label className="form-label">Account Number</label>
          <input
            type="text"
            value={bank.accountNumber}
            onChange={(e) => handleChange(e, index, 'bankAccounts', bIndex, 'accountNumber')}
            className="form-input"
            required
          />
        </div>

        <div className="section-field">
          <label className="form-label">IFSC Code</label>
          <input
            type="text"
            value={bank.ifscCode}
            onChange={(e) => handleChange(e, index, 'bankAccounts', bIndex, 'ifscCode')}
            className="form-input"
            required
          />
        </div>

        <div className="section-field">
          <label className="form-label">Account Type</label>
          <input
            type="text"
            value={bank.accountType}
            onChange={(e) => handleChange(e, index, 'bankAccounts', bIndex, 'accountType')}
            className="form-input"
            required
          />
        </div>

        {vendor.bankAccounts.length > 1 && (
          <button
            type="button"
            className="delete-button"
            onClick={() => removeSectionItem(index, 'bankAccounts', bIndex)}
          >
            DELETE❌
          </button>
        )}
      </div>
    </div>
  ))}

  <button
    type="button"
    className="add-button"
    onClick={() => addSectionItem(index, 'bankAccounts')}
  >
    + Add Bank Account
  </button>
</div>



          </div>
        ))}

        <div className="form-actions">
          <button type="button" className="add-button" onClick={addVendor}>
            ➕ Add Vendor
          </button>
          <button type="submit" className="submit-button">
            ✅ Preview
          </button>
        </div>
      </form>


        {/* <form onSubmit={handleVendorPreview} className="vendor-form">
          {vendors.map((vendor, index) => (
            <div key={index} className="vendor-box">
              <h2 className="form-title">Vendor-{index + 1}</h2>
              {vendors.length > 1 && (
                <button type="button" className="delete-vendor-btn" onClick={() => removeVendor(index)}>🗑 Delete Vendor</button>
              )}

              <div className="form-grid">
                <input type="text" name="vendorName" placeholder="Vendor Name" value={vendor.vendorName} onChange={(e) => handleChange(e, index)} className="form-input" required />
                <input type="text" name="vendorType" placeholder="Vendor Type" value={vendor.vendorType} onChange={(e) => handleChange(e, index)} className="form-input" required />
                <input type="text" name="gstNumber" placeholder="GST Number" value={vendor.gstNumber} onChange={(e) => handleChange(e, index)} className="form-input" />
                <input type="text" name="panNumber" placeholder="PAN Number" value={vendor.panNumber} onChange={(e) => handleChange(e, index)} className="form-input" />
              
              </div>

          
              <div className="section">
                <h3 className="section-title">Contact Persons</h3>
                {vendor.contacts.map((contact, cIndex) => (
                  <div key={cIndex} className="section-grid">
                    <input type="text" placeholder="Name" value={contact.name} onChange={(e) => handleChange(e, index, 'contacts', cIndex, 'name')} className="form-input" required />
                    <input type="email" placeholder="Email" value={contact.email} onChange={(e) => handleChange(e, index, 'contacts', cIndex, 'email')} className="form-input" required />
                    <input type="tel" placeholder="Phone" value={contact.phone} onChange={(e) => handleChange(e, index, 'contacts', cIndex, 'phone')} className="form-input" required />
                    <input type="text" placeholder="Designation" value={contact.designation} onChange={(e) => handleChange(e, index, 'contacts', cIndex, 'designation')} className="form-input" />
                    {vendor.contacts.length > 1 && (
                      <button type="button" className="delete-button" onClick={() => removeSectionItem(index, 'contacts', cIndex)}>Delete</button>
                    )}
                  </div>
                ))}
                <button type="button" className="add-button" onClick={() => addSectionItem(index, 'contacts')}>+ Add Contact</button>
              </div>

            
              <div className="section">
                <h3 className="section-title">Bank Details</h3>
                {vendor.bankAccounts.map((bank, bIndex) => (
                  <div key={bIndex} className="section-grid">
                    <input type="text" placeholder="Bank Name" value={bank.bankName} onChange={(e) => handleChange(e, index, 'bankAccounts', bIndex, 'bankName')} className="form-input" required />
                    <input type="text" placeholder="Account Number" value={bank.accountNumber} onChange={(e) => handleChange(e, index, 'bankAccounts', bIndex, 'accountNumber')} className="form-input" required />
                    <input type="text" placeholder="IFSC Code" value={bank.ifscCode} onChange={(e) => handleChange(e, index, 'bankAccounts', bIndex, 'ifscCode')} className="form-input" required />
                    <input type="text" placeholder="Account Type" value={bank.accountType} onChange={(e) => handleChange(e, index, 'bankAccounts', bIndex, 'accountType')} className="form-input" required />
                    {vendor.bankAccounts.length > 1 && (
                      <button type="button" className="delete-button" onClick={() => removeSectionItem(index, 'bankAccounts', bIndex)}>Delete</button>
                    )}
                  </div>
                ))}
                <button type="button" className="add-button" onClick={() => addSectionItem(index, 'bankAccounts')}>+ Add Bank Account</button>
              </div>
            </div>
          ))}

          <button type="button" className="add-button" onClick={addVendor}>➕ Add Vendor</button>
          <button type="submit" className="submit-button">✅ Preview</button>
        </form> */}
      </div>

        {/* ✅ Excel Upload Dialog */}
        {showDialog && (
        <div className="dialog-overlay">
            <div className="dialog-box">
            <h3>Upload Excel file to fetch PR details</h3>
            <p>
            Please upload a valid Excel file with columns as shown in the{" "}
            <button type="button" onClick={handleDownloadSample}>
                sample sheet
            </button>.
            </p>
            <p>The Excel file must have the requisite columns stated in the sample.</p>
            {/* <input type="file" accept=".xlsx, .xls" onChange={handleExcelChange} /> */}
            <input type="file" multiple accept=".xlsx, .xls" onChange={handleExcelChange} />

            <div className="dialog-actions">
                <button onClick={handleExcelSubmit}>📤 Upload</button>
                <button onClick={() => setShowDialog(false)}>❌ Close</button>
            </div>
            </div>

        </div>
        
        )}
    </>
  );
};

export default VendorOnboardingForm;
