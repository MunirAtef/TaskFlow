import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

interface AddUserFormProps {
  onSuccess: () => void;
}

export default function AddUserForm({ onSuccess }: AddUserFormProps) {
  const [newUser, setNewUser] = useState({
    fullName: "",
    username: "",
    nationalId: "",
    phone: "",
    role: "",
    email: "",
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const addUserMutation = useMutation({
    mutationFn: async (userData: typeof newUser) => {
      const response = await apiRequest("POST", "/api/users", userData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "تم إضافة المستخدم بنجاح",
        description: "تم إنشاء حساب المستخدم الجديد",
      });
      
      // Reset form
      setNewUser({
        fullName: "",
        username: "",
        nationalId: "",
        phone: "",
        role: "",
        email: "",
      });
      
      // Refresh users list
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      onSuccess();
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "غير مخول",
          description: "تم تسجيل الخروج. جاري إعادة التوجيه...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      
      toast({
        title: "خطأ في إضافة المستخدم",
        description: "فشل في إنشاء المستخدم. يرجى المحاولة مرة أخرى.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    if (!newUser.fullName || !newUser.username || !newUser.nationalId || !newUser.phone || !newUser.role) {
      toast({
        title: "بيانات ناقصة",
        description: "يرجى ملء جميع الحقول المطلوبة",
        variant: "destructive",
      });
      return;
    }

    // Validate national ID format (14 digits)
    if (!/^\d{14}$/.test(newUser.nationalId)) {
      toast({
        title: "رقم قومي غير صحيح",
        description: "يجب أن يكون الرقم القومي 14 رقماً",
        variant: "destructive",
      });
      return;
    }

    addUserMutation.mutate(newUser);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="fullName">الاسم الرباعي *</Label>
        <Input
          id="fullName"
          type="text"
          required
          className="text-right"
          placeholder="أدخل الاسم الرباعي"
          value={newUser.fullName}
          onChange={(e) => setNewUser(prev => ({ ...prev, fullName: e.target.value }))}
        />
      </div>

      <div>
        <Label htmlFor="username">اسم المستخدم *</Label>
        <Input
          id="username"
          type="text"
          required
          className="text-right"
          placeholder="أدخل اسم المستخدم"
          value={newUser.username}
          onChange={(e) => setNewUser(prev => ({ ...prev, username: e.target.value }))}
        />
      </div>

      <div>
        <Label htmlFor="email">البريد الإلكتروني</Label>
        <Input
          id="email"
          type="email"
          className="text-right"
          placeholder="أدخل البريد الإلكتروني"
          value={newUser.email}
          onChange={(e) => setNewUser(prev => ({ ...prev, email: e.target.value }))}
        />
      </div>

      <div>
        <Label htmlFor="nationalId">الرقم القومي *</Label>
        <Input
          id="nationalId"
          type="text"
          required
          pattern="[0-9]{14}"
          className="text-right"
          placeholder="أدخل الرقم القومي (14 رقم)"
          value={newUser.nationalId}
          onChange={(e) => setNewUser(prev => ({ ...prev, nationalId: e.target.value }))}
        />
      </div>

      <div>
        <Label htmlFor="phone">رقم الهاتف *</Label>
        <Input
          id="phone"
          type="tel"
          required
          className="text-right"
          placeholder="أدخل رقم الهاتف"
          value={newUser.phone}
          onChange={(e) => setNewUser(prev => ({ ...prev, phone: e.target.value }))}
        />
      </div>

      <div>
        <Label htmlFor="role">الدور *</Label>
        <Select value={newUser.role} onValueChange={(value) => setNewUser(prev => ({ ...prev, role: value }))}>
          <SelectTrigger>
            <SelectValue placeholder="اختر الدور" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="admin">مدير النظام</SelectItem>
            <SelectItem value="user">مستخدم</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
        <p className="text-sm text-gray-700">
          <i className="fas fa-info-circle text-yellow-600 ml-1"></i>
          سيتم تعيين كلمة المرور الافتراضية "1234" ويُطلب من المستخدم تغييرها عند أول دخول.
        </p>
      </div>

      <div className="flex justify-end space-x-reverse space-x-4 mt-6">
        <Button type="button" variant="outline" onClick={onSuccess}>
          إلغاء
        </Button>
        <Button type="submit" disabled={addUserMutation.isPending}>
          {addUserMutation.isPending ? (
            <>
              <i className="fas fa-spinner fa-spin ml-2"></i>
              جاري الإضافة...
            </>
          ) : (
            <>
              <i className="fas fa-user-plus ml-2"></i>
              إضافة المستخدم
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
