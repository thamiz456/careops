import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://hgsmyjxdjvhkxkkuydbe.supabase.co"
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhnc215anhkanZoa3hra3V5ZGJlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA3MzE3MDUsImV4cCI6MjA4NjMwNzcwNX0.SD0OQcnQRoLeUh-YgyIo4SEDSwcrfeD126k-o-fFU_8"

export const supabase = createClient(supabaseUrl, supabaseKey)
