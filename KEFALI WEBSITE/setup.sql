-- KEFALIHAIR DATABASE SETUP SQL

-- 1. Products Table
CREATE TABLE IF NOT EXISTS public.products (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    price NUMERIC NOT NULL,
    description TEXT,
    category TEXT,
    texture TEXT,
    length TEXT,
    origin TEXT,
    images TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Videos Table
CREATE TABLE IF NOT EXISTS public.videos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    video_url TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Storage Buckets
-- Note: You must create 'images' and 'videos' buckets in the Supabase Dashboard > Storage.
-- Ensure they are set to PUBLIC if you want them accessible via URL.

-- 4. Enable Row Level Security
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies for Products
CREATE POLICY "Public Read Access" ON public.products FOR SELECT USING (true);
CREATE POLICY "Admin All Access" ON public.products 
    FOR ALL USING (auth.role() = 'authenticated') 
    WITH CHECK (auth.role() = 'authenticated');

-- 6. RLS Policies for Videos
CREATE POLICY "Public Read Access" ON public.videos FOR SELECT USING (true);
CREATE POLICY "Admin All Access" ON public.videos 
    FOR ALL USING (auth.role() = 'authenticated') 
    WITH CHECK (auth.role() = 'authenticated');

-- 7. Storage Policies (Example for 'images' bucket)
-- You may need to set these in the Supabase UI under Storage > Policies
-- Allow public select on images: true
-- Allow authenticated insert/update/delete on images: auth.role() = 'authenticated'
