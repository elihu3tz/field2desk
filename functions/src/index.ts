
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { google } from 'googleapis';

admin.initializeApp();
const db = admin.firestore();
db.settings({ ignoreUndefinedProperties: true });

// --- New Google Docs Integration ---

export const createGoogleDocReport = functions.https.onRequest(async (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');

  try {
    // This is a simpler and more robust way to authenticate
    const auth = new google.auth.GoogleAuth({
      scopes: ['https://www.googleapis.com/auth/documents']
    });
    
    // Pass the auth object directly
    const docs = google.docs({ version: 'v1', auth: auth });

    const title = `דוח סיור הנדסי - TEST-${Date.now()}`;
    
    // Create the document
    const createResponse = await docs.documents.create({
      requestBody: {
        title: title,
      },
    });

    const docId = createResponse.data.documentId;
    if (!docId) {
      throw new Error("Failed to create document.");
    }

    // Add content to the document
    await docs.documents.batchUpdate({
      documentId: docId,
      requestBody: {
        requests: [
          {
            insertText: {
              location: { index: 1 }, // Start at the beginning of the document
              text: `כתובת: רחוב הרצל 10, תל אביב\n`
            }
          },
          {
            insertText: {
              location: { index: 1 },
              text: `תאריך: ${new Date().toLocaleDateString('he-IL')}\n`
            }
          },
          {
            insertText: {
              location: { index: 1 },
              text: `ממצאים: הבניין במצב טוב, לא נמצאו נזקים\n\n`
            }
          },
           {
            insertText: {
              location: { index: 1 },
              text: `מספר תיק: TEST-${Date.now()}\n`
            }
          },
          {
            insertText: {
              location: { index: 1 }, // Keep inserting at the top
              text: `🎯 דוח סיור הנדסי\n\n`
            }
          }
        ]
      }
    });
    
    const docUrl = `https://docs.google.com/document/d/${docId}/edit`;

    // Respond with the URL of the newly created document
    res.status(200).json({
      message: "Successfully created Google Doc report!",
      documentUrl: docUrl
    });

  } catch (error: any) {
    console.error("Error creating Google Doc:", error);
    res.status(500).json({ error: error.message });
  }
});


// --- Deprecated HTML function ---
// Kept for reference, but the new function is createGoogleDocReport
export const createTestReport = functions.https.onRequest(async (req, res) => {
  res.set('Access-control-Allow-Origin', '*');
  res.status(404).send("This function is deprecated. Please use createGoogleDocReport.");
});

// --- Other functions ---

export const healthCheck = functions.https.onRequest((req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.json({ 
    status: 'Field2Desk Ready!', 
    report_url: 'https://us-central1-site2file.cloudfunctions.net/createGoogleDocReport' // Updated URL
  });
});

export const helloWorld = functions.https.onRequest((req, res) => {
  res.send("Field2Desk Works! 🚀");
});
