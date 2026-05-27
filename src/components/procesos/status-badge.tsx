import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export function StatusBadge({ status }: { status: 'activo' | 'completado' | 'critico' }) {
  const configs = {
    activo: { label: 'En Proceso', className: 'bg-blue-100 text-blue-700 border-blue-200' },
    completado: { label: 'Finalizado', className: 'bg-green-100 text-green-700 border-green-200' },
    critico: { label: 'Demorado', className: 'bg-orange-100 text-orange-700 border-orange-200' },
  }

  const config = configs[status]

  return (
    <Badge variant="outline" className={cn("px-2 py-0 font-medium", config.className)}>
      {config.label}
    </Badge>
  )
}
