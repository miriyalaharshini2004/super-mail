// Firebase Configuration
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID",
    measurementId: "YOUR_MEASUREMENT_ID"
};

// Initialize Firebase
let app, auth, db;

try {
    app = firebase.initializeApp(firebaseConfig);
    auth = firebase.auth();
    db = firebase.firestore();
    
    console.log("Firebase initialized successfully");
    
    // Enable offline persistence
    if (db) {
        db.enablePersistence()
            .catch((err) => {
                if (err.code === 'failed-precondition') {
                    console.warn("Multiple tabs open, persistence can only be enabled in one tab at a time.");
                } else if (err.code === 'unimplemented') {
                    console.warn("The current browser does not support all of the features required to enable persistence.");
                }
            });
    }
    
} catch (error) {
    console.error("Error initializing Firebase:", error);
}

// Firebase Authentication State Listener
if (auth) {
    auth.onAuthStateChanged((user) => {
        if (user) {
            console.log("User is signed in:", user.email);
            
            // Store user data in sessionStorage
            sessionStorage.setItem('currentUser', JSON.stringify({
                uid: user.uid,
                email: user.email,
                displayName: user.displayName
            }));
            
            // Log user activity
            if (typeof logActivity === 'function') {
                logActivity('user_login', `User ${user.email} logged in`);
            }
            
            // Redirect to admin dashboard if on login page
            if (window.location.pathname.includes('login.html') && !window.location.pathname.includes('admin')) {
                window.location.href = 'admin/dashboard.html';
            }
        } else {
            console.log("User is signed out");
            
            // Clear user data from sessionStorage
            sessionStorage.removeItem('currentUser');
            
            // Log user activity
            if (typeof logActivity === 'function') {
                logActivity('user_logout', 'User logged out');
            }
            
            // Redirect to login page if on admin pages
            if (window.location.pathname.includes('admin') && !window.location.pathname.includes('login.html')) {
                window.location.href = 'login.html';
            }
        }
    });
}

// Utility functions for Firebase operations
const firebaseUtils = {
    // Add document to collection
    addDocument: async (collection, data) => {
        try {
            const docRef = await db.collection(collection).add({
                ...data,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            
            console.log(`Document added to ${collection} with ID:`, docRef.id);
            
            if (typeof logActivity === 'function') {
                logActivity('document_added', `Added document to ${collection} with ID: ${docRef.id}`);
            }
            
            return { success: true, id: docRef.id };
        } catch (error) {
            console.error(`Error adding document to ${collection}:`, error);
            
            if (typeof logActivity === 'function') {
                logActivity('error', `Error adding document to ${collection}: ${error.message}`);
            }
            
            return { success: false, error: error.message };
        }
    },
    
    // Get documents from collection
    getDocuments: async (collection, filters = [], orderBy = null, limit = null) => {
        try {
            let query = db.collection(collection);
            
            // Apply filters
            filters.forEach(filter => {
                query = query.where(filter.field, filter.operator, filter.value);
            });
            
            // Apply ordering
            if (orderBy) {
                query = query.orderBy(orderBy.field, orderBy.direction || 'asc');
            }
            
            // Apply limit
            if (limit) {
                query = query.limit(limit);
            }
            
            const snapshot = await query.get();
            const documents = [];
            
            snapshot.forEach(doc => {
                documents.push({
                    id: doc.id,
                    ...doc.data()
                });
            });
            
            console.log(`Retrieved ${documents.length} documents from ${collection}`);
            return { success: true, data: documents };
        } catch (error) {
            console.error(`Error getting documents from ${collection}:`, error);
            
            if (typeof logActivity === 'function') {
                logActivity('error', `Error getting documents from ${collection}: ${error.message}`);
            }
            
            return { success: false, error: error.message };
        }
    },
    
    // Update document
    updateDocument: async (collection, id, data) => {
        try {
            await db.collection(collection).doc(id).update({
                ...data,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            
            console.log(`Document updated in ${collection} with ID:`, id);
            
            if (typeof logActivity === 'function') {
                logActivity('document_updated', `Updated document in ${collection} with ID: ${id}`);
            }
            
            return { success: true };
        } catch (error) {
            console.error(`Error updating document in ${collection}:`, error);
            
            if (typeof logActivity === 'function') {
                logActivity('error', `Error updating document in ${collection}: ${error.message}`);
            }
            
            return { success: false, error: error.message };
        }
    },
    
    // Delete document
    deleteDocument: async (collection, id) => {
        try {
            await db.collection(collection).doc(id).delete();
            
            console.log(`Document deleted from ${collection} with ID:`, id);
            
            if (typeof logActivity === 'function') {
                logActivity('document_deleted', `Deleted document from ${collection} with ID: ${id}`);
            }
            
            return { success: true };
        } catch (error) {
            console.error(`Error deleting document from ${collection}:`, error);
            
            if (typeof logActivity === 'function') {
                logActivity('error', `Error deleting document from ${collection}: ${error.message}`);
            }
            
            return { success: false, error: error.message };
        }
    },
    
    // Get single document
    getDocument: async (collection, id) => {
        try {
            const doc = await db.collection(collection).doc(id).get();
            
            if (doc.exists) {
                console.log(`Document retrieved from ${collection} with ID:`, id);
                return { success: true, data: { id: doc.id, ...doc.data() } };
            } else {
                console.log(`No document found in ${collection} with ID:`, id);
                return { success: false, error: 'Document not found' };
            }
        } catch (error) {
            console.error(`Error getting document from ${collection}:`, error);
            
            if (typeof logActivity === 'function') {
                logActivity('error', `Error getting document from ${collection}: ${error.message}`);
            }
            
            return { success: false, error: error.message };
        }
    },
    
    // Upload file to Firebase Storage (if needed)
    uploadFile: async (file, path) => {
        try {
            // Note: This requires firebase-storage to be included
            if (!firebase.storage) {
                throw new Error('Firebase Storage is not initialized');
            }
            
            const storageRef = firebase.storage().ref();
            const fileRef = storageRef.child(path);
            
            const snapshot = await fileRef.put(file);
            const downloadURL = await snapshot.ref.getDownloadURL();
            
            console.log('File uploaded successfully:', downloadURL);
            
            if (typeof logActivity === 'function') {
                logActivity('file_uploaded', `File uploaded to ${path}`);
            }
            
            return { success: true, url: downloadURL };
        } catch (error) {
            console.error('Error uploading file:', error);
            
            if (typeof logActivity === 'function') {
                logActivity('error', `Error uploading file: ${error.message}`);
            }
            
            return { success: false, error: error.message };
        }
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { firebaseUtils, auth, db };
} else {
    window.firebaseUtils = firebaseUtils;
    window.firebaseAuth = auth;
    window.firebaseDB = db;
}