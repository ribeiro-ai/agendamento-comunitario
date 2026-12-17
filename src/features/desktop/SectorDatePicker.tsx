import { createPortal } from 'react-dom'
import { DateTrigger } from '../../components/ui/DateTrigger'
import { SelectOption } from '../../components/ui/SelectOption'
import { useFloatingMenu } from '../../components/ui/useFloatingMenu'
import { useMenuKeyboard } from '../../components/ui/useMenuKeyboard'
import { PAGES_COPY } from '../../copy/pages'
import type { IsoDate } from '../../domain/types'
import { formatDateBR } from '../../domain/validation'

export interface SectorDatePickerProps {
  value: IsoDate
  options: readonly IsoDate[]
  onChange: (date: IsoDate) => void
}

function DateMenu({ value, options, onSelect, onClose }: { value: IsoDate; options: readonly IsoDate[]; onSelect: (date: IsoDate) => void; onClose: () => void }) {
  const { ref, onKeyDown } = useMenuKeyboard<HTMLDivElement>(onClose)
  return (
    <div ref={ref} role="menu" tabIndex={-1} aria-label={PAGES_COPY.setores.dateMenu} onKeyDown={onKeyDown} className="flex w-60 flex-col gap-1 rounded-xl border border-default bg-base p-1 shadow-lg">
      {options.map((date) => (
        <SelectOption key={date} tabIndex={-1} label={formatDateBR(date)} selected={date === value} onClick={() => onSelect(date)} />
      ))}
    </div>
  )
}

/**
 * `Date Trigger` (4012:5880) do Setor aberto + menu de datas de atendimento (linguagem do `Select Menu`: radius xl, border/default,
 * base, shadow/lg, pad 4). Menu em portal (`useFloatingMenu`) abaixo do botão (não é cortado pelo `TableCard`); fecha com clique fora, scroll, Esc ou Tab.
 * [DADO AUSENTE]: Figma não tem o menu de datas — adotados o dia de atendimento e os próximos dias de Hospital do calendário.
 */
export function SectorDatePicker({ value, options, onChange }: SectorDatePickerProps) {
  const menu = useFloatingMenu()

  return (
    <>
      <DateTrigger ref={menu.triggerRef} date={formatDateBR(value)} open={menu.open} aria-haspopup="menu" onClick={menu.toggle} />
      {menu.open &&
        createPortal(
          <div ref={menu.menuRef} className="fixed z-50" style={menu.menuStyle}>
            <DateMenu
              value={value}
              options={options}
              onClose={menu.close}
              onSelect={(date) => {
                onChange(date)
                menu.close()
              }}
            />
          </div>,
          document.body,
        )}
    </>
  )
}
