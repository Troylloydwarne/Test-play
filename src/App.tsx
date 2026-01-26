import { TooltipProvider } from '@/components/ui/tooltip'
import { Toaster } from '@/components/ui/toaster'
import Index from '@/pages/Index'

function App() {
  return (
    <TooltipProvider>
      <Index />
      <Toaster />
    </TooltipProvider>
  )
}

export default App
