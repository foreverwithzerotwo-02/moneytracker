"use client";

import React from 'react';

// 定义分类的类型
interface Category {
  id: string;
  name: string;
  icon: string;
}

interface CategoryPickerProps {
  categories: Category[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export default function CategoryPicker({ categories, selectedId = '', onSelect }: CategoryPickerProps) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(70px,1fr))] gap-3 py-4">
      {categories.map((cat) => {
        const isSelected = selectedId === cat.id;
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelect(cat.id)}
            // 这里的 w-full 确保按钮填满 Grid 的格子
            className=" w-full flex flex-col items-center gap-2 group"
          >
            <div className={`
          w-14 h-14 rounded-2xl flex items-center justify-center text-2xl 
          transition-all duration-200  cursor-pointer hover:bg-pink-300
          ${isSelected
                ? 'bg-pink-300 text-white shadow-lg scale-110'
                : 'bg-gray-100 text-gray-600 group-active:scale-95'}
        `}>
              {cat.icon}
            </div>
            <span className={`text-xs font-medium ${isSelected ? 'text-pink-400' : 'text-gray-500'}`}>
              {cat.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}