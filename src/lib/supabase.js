import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://jmsqjsqqjoskmetvtgug.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imptc3Fqc3Fxam9za21ldHZ0Z3VnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2OTc1MzMsImV4cCI6MjExMjI3MzUzM30.dPcTBH23w49jGE_QCLu24_2mxIO4wTqm6z-96huuGt0'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
})
