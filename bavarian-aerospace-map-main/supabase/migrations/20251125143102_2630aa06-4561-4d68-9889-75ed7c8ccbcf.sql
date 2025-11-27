-- Create enum for submission request types
CREATE TYPE public.submission_request_type AS ENUM ('new', 'update');

-- Create enum for submission status
CREATE TYPE public.submission_status AS ENUM ('pending', 'reviewed', 'approved', 'rejected');

-- Create submissions table
CREATE TABLE public.submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_name TEXT NOT NULL,
  website TEXT,
  sector TEXT NOT NULL,
  location TEXT NOT NULL,
  description TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  request_type submission_request_type NOT NULL DEFAULT 'new',
  status submission_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert submissions (public form)
CREATE POLICY "Anyone can submit organizations"
ON public.submissions
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Only authenticated users can view submissions (for admin purposes later)
CREATE POLICY "Authenticated users can view submissions"
ON public.submissions
FOR SELECT
TO authenticated
USING (true);