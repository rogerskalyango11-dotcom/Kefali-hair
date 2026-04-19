/**
 * Supabase Connection - Event Driven Version
 * This version signals the rest of the site as soon as it's ready.
 */

const supabaseUrl = 'https://lfaxhktcqxissuxsicup.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxmYXhoa3RjcXhpc3N1eHNpY3VwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYzNzE0NzQsImV4cCI6MjA5MTk0NzQ3NH0.QFy6978sQbWNYPoLI2VAAJgZ2WqFj-g-7ONJvGcJBz0';

const connectSupabase = () => {
    if (window.supabase && !window.supabaseClient) {
        try {
            window.supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);
            console.log("✅ Connection established.");
            // Dispatch a global event so other pages know we are ready
            window.dispatchEvent(new CustomEvent('supabaseReady'));
            return true;
        } catch (e) {
            console.error("Connection failed:", e.message);
        }
    }
    return !!window.supabaseClient;
};

// Start trying immediately
connectSupabase();

// Keep trying just in case the CDN is slow
let attempts = 0;
const interval = setInterval(() => {
    attempts++;
    if (connectSupabase() || attempts > 50) {
        clearInterval(interval);
        if (attempts > 50) console.error("Supabase load timed out.");
    }
}, 100);
