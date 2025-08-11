import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Landing() {
  const [credentials, setCredentials] = useState({ username: "", password: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 to-blue-100" dir="rtl">
      <div className="max-w-md w-full space-y-8 p-8">
        <div className="text-center">
          <div className="mx-auto h-20 w-20 bg-primary rounded-full flex items-center justify-center mb-4">
            <i className="fas fa-archive text-white text-2xl"></i>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">أرشيف مكتب مدير المرور</h2>
          <p className="text-lg text-gray-600">الإسكندرية</p>
        </div>
        
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="username">اسم المستخدم</Label>
                  <Input
                    id="username"
                    type="text"
                    required
                    className="text-right"
                    placeholder="أدخل اسم المستخدم"
                    value={credentials.username}
                    onChange={(e) => setCredentials(prev => ({ ...prev, username: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="password">كلمة المرور</Label>
                  <Input
                    id="password"
                    type="password"
                    required
                    className="text-right"
                    placeholder="أدخل كلمة المرور"
                    value={credentials.password}
                    onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                  />
                </div>
              </div>
              
              <Button type="submit" className="w-full">
                <span className="absolute right-0 inset-y-0 flex items-center pr-3">
                  <i className="fas fa-sign-in-alt text-primary-light"></i>
                </span>
                تسجيل الدخول
              </Button>
              
              <div className="text-center text-sm text-gray-600 bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                <p className="font-semibold mb-1">للدخول استخدم حساب Replit الخاص بك</p>
                <p>سيتم تسجيل الدخول تلقائياً</p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
