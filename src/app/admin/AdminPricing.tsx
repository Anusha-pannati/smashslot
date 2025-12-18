"use client"

import { togglePricingRule, updatePricingRule } from "@/app/actions"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { useState } from "react"

export default function AdminPricing({ rules }: { rules: any[] }) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Rule Name</TableHead>
            <TableHead>Slug</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Value</TableHead>
            <TableHead className="text-right">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rules.map((rule) => (
            <TableRow key={rule.id}>
              <TableCell className="font-medium">{rule.name}</TableCell>
              <TableCell className="text-muted-foreground">{rule.slug}</TableCell>
              <TableCell>{rule.type}</TableCell>
              <TableCell>
                 <Input 
                   type="number" 
                   defaultValue={rule.value} 
                   onBlur={(e) => updatePricingRule(rule.id, Number(e.target.value))}
                   className="w-24 h-8"
                   step="0.1"
                 />
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <span className={`text-xs ${rule.isActive ? 'text-primary font-bold' : 'text-muted-foreground'}`}>
                    {rule.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <input
                    type="checkbox"
                    checked={rule.isActive}
                    onChange={(e) => togglePricingRule(rule.id, e.target.checked)}
                    className="accent-primary w-4 h-4 cursor-pointer"
                  />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
