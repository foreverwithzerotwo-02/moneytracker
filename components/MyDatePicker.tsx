"use client";

import * as React from "react";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale"; // 引入中文语言包
import { Calendar as CalendarIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface MyDatePickerProps {
  date: Date | undefined;
  setDate: (date: Date | undefined) => void;
}

export function MyDatePicker({ date, setDate }: MyDatePickerProps) {

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className={cn(
            "w-full justify-start text-left font-normal h-12 rounded-2xl border-gray-100 bg-gray-50",
            !date && "text-muted-foreground"
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4 text-gray-400" />
          {date ? format(date, "PPP", { locale: zhCN }) : <span>选择日期</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          initialFocus
          locale={zhCN} // 设置为中文
        />
      </PopoverContent>
    </Popover>
  );
}