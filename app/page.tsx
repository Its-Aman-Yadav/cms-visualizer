"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Trash2 } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const defaultArijitTable = [
  { curriculum: "Qatar", subject: "English", topic: "X1", skill: "S1", book: "No" },
  { curriculum: "Qatar", subject: "English", topic: "X1", skill: "S2", book: "No" },
  { curriculum: "Qatar", subject: "English", topic: "X2", skill: "S3", book: "No" },
  { curriculum: "IB", subject: "Math", topic: "T1", skill: "M1", book: "No" },
]

export default function CurriculumManager() {
  const [arijitTable] = useState(defaultArijitTable)
  const [masterTable, setMasterTable] = useState([...defaultArijitTable])
  const [curriculumContexts, setCurriculumContexts] = useState<Record<string, "Yes" | "No">>({})
  const [bookAvailability, setBookAvailability] = useState<Record<string, "Yes" | "No">>({})
  const [form, setForm] = useState({
    curriculum: "Qatar",
    subject: "English",
    topic: "",
    skill: "",
    book: "No",
  })

  const handleAddEntry = () => {
    const updated = [...masterTable, form]
    setMasterTable(updated)
    setForm({ curriculum: "Qatar", subject: "English", topic: "", skill: "", book: "No" })
  }

  const handleDelete = (index: number) => {
    const updated = [...masterTable]
    updated.splice(index, 1)
    setMasterTable(updated)
  }

  const handleContextChange = (curriculum: string, value: "Yes" | "No") => {
    setCurriculumContexts({ ...curriculumContexts, [curriculum]: value })
  }

  const handleBookAvailabilityChange = (curriculum: string, subject: string, value: "Yes" | "No") => {
    const key = `${curriculum}||${subject}`
    setBookAvailability({ ...bookAvailability, [key]: value })

    const updatedMaster = masterTable.map((entry) => {
      if (entry.curriculum === curriculum && entry.subject === subject) {
        return { ...entry, book: value }
      }
      return entry
    })
    setMasterTable(updatedMaster)
  }

  const groupedPreview = masterTable.reduce((acc, item) => {
    const { curriculum, subject, topic, skill, book } = item
    if (!acc[curriculum]) acc[curriculum] = { context: curriculumContexts[curriculum] || "No", subjects: {} }
    if (!acc[curriculum].subjects[subject]) acc[curriculum].subjects[subject] = { book: bookAvailability[`${curriculum}||${subject}`] || "No", topics: {} }
    if (!acc[curriculum].subjects[subject].topics[topic]) acc[curriculum].subjects[subject].topics[topic] = []
    acc[curriculum].subjects[subject].topics[topic].push(skill)
    return acc
  }, {} as Record<string, { context: string; subjects: Record<string, { book: string; topics: Record<string, string[]> }> }>)

  const uniqueCurriculums = Array.from(new Set(masterTable.map((entry) => entry.curriculum)))
  const uniqueSubjectsPerCurriculum = Array.from(new Set(masterTable.map((entry) => `${entry.curriculum}||${entry.subject}`)))

  return (
    <div className="p-6 space-y-6">
      <div>
        <h3 className="font-bold text-lg mb-2">Add Entry</h3>
        <div className="grid md:grid-cols-6 gap-2">
          <Input placeholder="Curriculum" value={form.curriculum} onChange={(e) => setForm({ ...form, curriculum: e.target.value })} />
          <Input placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          <Input placeholder="Topic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} />
          <Input placeholder="Skill" value={form.skill} onChange={(e) => setForm({ ...form, skill: e.target.value })} />
          <Button onClick={handleAddEntry}>Add Entry</Button>
        </div>
      </div>

      <Card className="p-4">
        <h3 className="font-semibold mb-2">📘 Curriculum Context</h3>
        <div className="space-y-4">
          {uniqueCurriculums.map((curr) => (
            <div key={curr} className="flex items-center gap-4">
              <p className="font-medium w-32">{curr}</p>
              <Select value={curriculumContexts[curr] || "No"} onValueChange={(value: "Yes" | "No") => handleContextChange(curr, value)}>
                <SelectTrigger className="w-[120px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Yes">Yes</SelectItem>
                  <SelectItem value="No">No</SelectItem>
                </SelectContent>
              </Select>
              {curriculumContexts[curr] === "No" && <p className="text-sm text-red-500 ml-2">Context Provided: Don't use</p>}
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-4">
        <h3 className="font-semibold mb-2">📚 Subject Book Availability</h3>
        <div className="space-y-4">
          {uniqueSubjectsPerCurriculum.map((combo) => {
            const [curriculum, subject] = combo.split("||")
            const key = `${curriculum}||${subject}`
            return (
              <div key={key} className="flex items-center gap-4">
                <p className="w-32 font-medium">{curriculum}</p>
                <p className="w-32">{subject}</p>
                <Select value={bookAvailability[key] || "No"} onValueChange={(value: "Yes" | "No") => handleBookAvailabilityChange(curriculum, subject, value)}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Yes">Yes</SelectItem>
                    <SelectItem value="No">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )
          })}
        </div>
      </Card>

      <div>
        <h3 className="font-semibold text-lg mb-2">📂 Curriculum Structure (From Master Table)</h3>
        {Object.entries(groupedPreview).map(([curriculum, data]) => (
          <div key={curriculum} className="mb-4">
            <h4 className="text-md font-bold mb-1">{curriculum} <span className="text-xs text-gray-500">({data.context === "Yes" ? "Context Used" : "Context: Don't use"})</span></h4>
            {Object.entries(data.subjects).map(([subject, sData]) => (
              <div key={subject} className="ml-4 mb-2">
                <p className="font-semibold">{subject} <span className="text-xs text-gray-500">({sData.book === "Yes" ? "📗 Book" : "No Book"})</span></p>
                {Object.entries(sData.topics).map(([topic, skills]) => (
                  <div key={topic} className="ml-6">
                    <span className="text-blue-500 font-bold">■ {topic}</span>
                    <ul className="list-disc list-inside ml-4">
                      {skills.map((skill, i) => <li key={i}>{skill}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>

      <Card className="p-4">
        <h3 className="font-semibold mb-2">📋 Master Table (Editable)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2 border">Curriculum</th>
                <th className="p-2 border">Subject</th>
                <th className="p-2 border">Topic</th>
                <th className="p-2 border">Skill</th>
                <th className="p-2 border">Book</th>
                <th className="p-2 border">Action</th>
              </tr>
            </thead>
            <tbody>
              {masterTable.map((row, index) => (
                <tr key={index}>
                  <td className="p-2 border">{row.curriculum}</td>
                  <td className="p-2 border">{row.subject}</td>
                  <td className="p-2 border">{row.topic}</td>
                  <td className="p-2 border">{row.skill}</td>
                  <td className="p-2 border">{row.book}</td>
                  <td className="p-2 border text-center">
                    <button onClick={() => handleDelete(index)}>
                      <Trash2 size={16} className="text-red-500" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="p-4">
        <h3 className="font-semibold mb-2">📃 Arijit Table (Read Only)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2 border">Curriculum</th>
                <th className="p-2 border">Subject</th>
                <th className="p-2 border">Topic</th>
                <th className="p-2 border">Skill</th>
                <th className="p-2 border">Book</th>
              </tr>
            </thead>
            <tbody>
              {arijitTable.map((row, index) => (
                <tr key={index}>
                  <td className="p-2 border">{row.curriculum}</td>
                  <td className="p-2 border">{row.subject}</td>
                  <td className="p-2 border">{row.topic}</td>
                  <td className="p-2 border">{row.skill}</td>
                  <td className="p-2 border">{row.book}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}