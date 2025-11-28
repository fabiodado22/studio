"use client"

import * as React from "react"
import { format, set, startOfMonth, isValid, addYears } from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker } from "react-day-picker"

import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

function CustomCaption(props: {
  displayMonth: Date
  fromYear: number
  toYear: number
  onMonthChange: (month: Date) => void
}) {
  const { displayMonth, fromYear, toYear, onMonthChange } = props

  const handleMonthChange = (monthIndex: string) => {
    const newMonth = Number(monthIndex)
    const newDate = set(displayMonth, { month: newMonth })
    onMonthChange(newDate)
  }

  const handleYearChange = (yearValue: string) => {
    const newYear = Number(yearValue)
    const newDate = set(displayMonth, { year: newYear })
    onMonthChange(newDate)
  }

  const months = Array.from({ length: 12 }, (_, i) => ({
    value: i,
    label: format(set(new Date(), { month: i }), "MMMM"),
  }))
  const years = Array.from(
    { length: toYear - fromYear + 1 },
    (_, i) => fromYear + i
  )

  return (
    <div className="flex justify-center items-center gap-1">
      <Select
        value={displayMonth.getMonth().toString()}
        onValueChange={handleMonthChange}
      >
        <SelectTrigger className="w-[120px]">
          <SelectValue placeholder="Seleziona un mese" />
        </SelectTrigger>
        <SelectContent>
          {months.map((month) => (
            <SelectItem key={month.value} value={month.value.toString()}>
              {month.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={displayMonth.getFullYear().toString()}
        onValueChange={handleYearChange}
      >
        <SelectTrigger className="w-[80px]">
          <SelectValue placeholder="Seleziona un anno" />
        </SelectTrigger>
        <SelectContent>
          {years.map((year) => (
            <SelectItem key={year} value={year.toString()}>
              {year}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  const [month, setMonth] = React.useState(
    props.defaultMonth || (props.selected && isValid(props.selected as Date) ? startOfMonth(props.selected as Date) : startOfMonth(new Date()))
  );

  React.useEffect(() => {
    if (props.selected && isValid(props.selected as Date)) {
      setMonth(startOfMonth(props.selected as Date));
    }
  }, [props.selected]);

  const handleMonthChange = (newMonth: Date) => {
    setMonth(newMonth);
    props.onMonthChange?.(newMonth);
  };
  
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      month={month}
      onMonthChange={handleMonthChange}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
        month: "space-y-4",
        caption: "flex justify-center pt-1 relative items-center",
        caption_label: "text-sm font-medium hidden",
        caption_dropdowns: "flex gap-1",
        nav: "space-x-1 flex items-center",
        nav_button: cn(
          buttonVariants({ variant: "outline" }),
          "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100"
        ),
        nav_button_previous: "absolute left-1",
        nav_button_next: "absolute right-1",
        table: "w-full border-collapse space-y-1",
        head_row: "flex",
        head_cell:
          "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]",
        row: "flex w-full mt-2",
        cell: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:bg-accent/50 [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
        day: cn(
          buttonVariants({ variant: "ghost" }),
          "h-9 w-9 p-0 font-normal aria-selected:opacity-100"
        ),
        day_range_end: "day-range-end",
        day_selected:
          "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
        day_today: "bg-accent text-accent-foreground",
        day_outside:
          "day-outside text-muted-foreground opacity-50 aria-selected:bg-accent/50 aria-selected:text-muted-foreground aria-selected:opacity-30",
        day_disabled: "text-muted-foreground opacity-50",
        day_range_middle:
          "aria-selected:bg-accent aria-selected:text-accent-foreground",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        IconLeft: ({ ...props }) => <ChevronLeft className="h-4 w-4" />,
        IconRight: ({ ...props }) => <ChevronRight className="h-4 w-4" />,
        Caption: (captionProps) => {
          const { fromYear, toYear } = props
          if (props.captionLayout === "dropdown-buttons" && fromYear && toYear) {
            return (
              <CustomCaption
                displayMonth={captionProps.displayMonth}
                fromYear={fromYear}
                toYear={toYear}
                onMonthChange={handleMonthChange}
              />
            )
          }
          // Fallback to default caption if props are not provided
          const { CaptionLabel } = require("react-day-picker") as typeof import("react-day-picker");
          return (
            <div className="flex justify-center items-center relative">
              <CaptionLabel {...captionProps} />
            </div>
          );
        },
      }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
