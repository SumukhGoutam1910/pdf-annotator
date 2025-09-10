"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, Loader2 } from "lucide-react"

export default function TestDBPage() {
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const testConnection = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/test-db")
      const data = await response.json()
      setResult(data)
    } catch (error) {
      setResult({
        success: false,
        message: "Failed to test connection",
        error: error instanceof Error ? error.message : "Unknown error",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto py-8 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">Database Connection Test</CardTitle>
          <CardDescription>
            Test your MongoDB connection to ensure the PDF annotator is properly configured.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button onClick={testConnection} disabled={loading} className="w-full">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Test Database Connection
          </Button>

          {result && (
            <Card
              className={`border-2 ${result.success ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}`}
            >
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-4">
                  {result.success ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600" />
                  )}
                  <span className="font-medium">{result.message}</span>
                </div>

                {result.success && (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <Badge variant="outline" className="text-green-700 border-green-300">
                        {result.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Database:</span>
                      <span className="font-mono">{result.database}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Host:</span>
                      <span className="font-mono">{result.host}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Port:</span>
                      <span className="font-mono">{result.port}</span>
                    </div>
                  </div>
                )}

                {!result.success && result.error && (
                  <div className="mt-2 p-3 bg-red-100 border border-red-200 rounded text-sm text-red-700">
                    <strong>Error:</strong> {result.error}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
