
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { useFirestore, useUser, useStorage } from "@/firebase";
import { doc, updateDoc, collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";
import { toast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Camera, Loader2 } from "lucide-react";

const CLASSES = [
  "1st Standard", "2nd Standard", "3rd Standard", "4th Standard", "5th Standard",
  "6th Standard", "7th Standard", "8th Standard", "9th Standard", "10th Standard",
  "11th Standard", "12th Standard"
];

const studentSchema = z.object({
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(2, "Last name is required"),
  rollNumber: z.string().min(1, "Roll number is required"),
  class: z.string().min(1, "Class is required"),
  section: z.string().min(1, "Section is required"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  gender: z.enum(["Male", "Female", "Other"]),
  parentName: z.string().min(2, "Parent name is required"),
  parentContact: z.string().min(1, "Parent contact is required"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  address: z.string().min(5, "Address is required"),
  admissionDate: z.string().min(1, "Admission date is required"),
  status: z.enum(["Excellent", "Good", "Watch", "At Risk"]),
  gpa: z.coerce.number().min(0).max(4.0).default(0),
  attendanceRate: z.coerce.number().min(0).max(100).default(100),
});

type StudentFormValues = z.infer<typeof studentSchema>;

interface StudentFormProps {
  initialData?: any;
  studentId?: string;
}

export function StudentForm({ initialData, studentId }: StudentFormProps) {
  const router = useRouter();
  const db = useFirestore();
  const storage = useStorage();
  const { user } = useUser();
  const [submitting, setSubmitting] = React.useState(false);
  const [uploadingPhoto, setUploadingPhoto] = React.useState(false);
  const [photoURL, setPhotoURL] = React.useState<string>(initialData?.profilePhoto || "");

  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: initialData || {
      firstName: "",
      lastName: "",
      rollNumber: "",
      class: "10th Standard",
      section: "",
      dateOfBirth: "",
      gender: "Male",
      parentName: "",
      parentContact: "",
      email: "",
      address: "",
      admissionDate: "",
      status: "Good",
      gpa: 0,
      attendanceRate: 100,
    },
  });

  React.useEffect(() => {
    if (!initialData && !form.getValues('admissionDate')) {
      form.setValue('admissionDate', new Date().toISOString().split('T')[0]);
    }
  }, [initialData, form]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?.schoolId) return;

    setUploadingPhoto(true);
    const storageRef = ref(storage, `schools/${user.schoolId}/students/${Date.now()}_${file.name}`);
    
    try {
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      setPhotoURL(url);
      toast({ title: "Photo Uploaded", description: "Profile photo updated successfully." });
    } catch (error) {
      console.error(error);
      toast({ variant: "destructive", title: "Upload Failed", description: "Could not upload image." });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const onSubmit = async (values: StudentFormValues) => {
    if (!db || !user?.schoolId) return;
    setSubmitting(true);

    const studentData = {
      ...values,
      name: `${values.firstName} ${values.lastName}`, 
      profilePhoto: photoURL,
      schoolId: user.schoolId,
      updatedAt: serverTimestamp(),
    };

    try {
      if (studentId) {
        const docRef = doc(db, "schools", user.schoolId, "students", studentId);
        updateDoc(docRef, studentData).catch(async (e) => {
          const permissionError = new FirestorePermissionError({
            path: docRef.path,
            operation: 'update',
            requestResourceData: studentData,
          });
          errorEmitter.emit('permission-error', permissionError);
        });
      } else {
        const collRef = collection(db, "schools", user.schoolId, "students");
        addDoc(collRef, { 
          ...studentData, 
          createdAt: serverTimestamp() 
        }).catch(async (e) => {
          const permissionError = new FirestorePermissionError({
            path: collRef.path,
            operation: 'create',
            requestResourceData: studentData,
          });
          errorEmitter.emit('permission-error', permissionError);
        });
      }

      // Add activity log
      const logRef = collection(db, "schools", user.schoolId, "activityLogs");
      addDoc(logRef, {
        action: studentId ? "UPDATE_STUDENT" : "CREATE_STUDENT",
        targetId: studentId || "new",
        targetType: "student",
        performedBy: user.uid,
        userName: user.name,
        timestamp: serverTimestamp(),
        details: `Student ${values.firstName} ${values.lastName} ${studentId ? 'updated' : 'enrolled'}.`
      });

      toast({
        title: studentId ? "Record Updated" : "Student Enrolled",
        description: `${values.firstName} ${values.lastName}'s data has been saved successfully.`,
      });
      router.push("/dashboard/students");
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save student record.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card className="border-none shadow-xl bg-card">
          <CardHeader>
            <CardTitle className="text-xl font-headline font-bold">Student Profile Photo</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-6">
            <div className="relative group">
              <Avatar className="h-32 w-32 border-4 border-background shadow-2xl">
                <AvatarImage src={photoURL} />
                <AvatarFallback className="bg-primary/10 text-primary text-4xl font-bold">
                  {form.watch("firstName")?.[0]}{form.watch("lastName")?.[0]}
                </AvatarFallback>
              </Avatar>
              <label 
                htmlFor="photo-upload" 
                className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity"
              >
                {uploadingPhoto ? (
                  <Loader2 className="h-8 w-8 text-white animate-spin" />
                ) : (
                  <Camera className="h-8 w-8 text-white" />
                )}
              </label>
              <input 
                id="photo-upload" 
                type="file" 
                className="hidden" 
                accept="image/*" 
                onChange={handlePhotoUpload}
                disabled={uploadingPhoto}
              />
            </div>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">Click photo to upload new image</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-xl bg-card">
          <CardHeader>
            <CardTitle className="text-xl font-headline font-bold">Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>First Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Last Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="gender"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gender</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="dateOfBirth"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date of Birth</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Student Email (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="john.doe@school.edu" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="rollNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Roll Number / ID</FormLabel>
                  <FormControl>
                    <Input placeholder="STU-2024-001" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card className="border-none shadow-xl bg-card">
          <CardHeader>
            <CardTitle className="text-xl font-headline font-bold">Academic & Contact</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <FormField
              control={form.control}
              name="class"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Grade / Class</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select class" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {CLASSES.map((cls) => (
                        <SelectItem key={cls} value={cls}>{cls}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="section"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Section</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. A" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="admissionDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Admission Date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="parentName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Parent / Guardian Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Robert Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="parentContact"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Parent Contact Number</FormLabel>
                  <FormControl>
                    <Input placeholder="+1 234 567 890" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Initial Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Excellent">Excellent</SelectItem>
                      <SelectItem value="Good">Good</SelectItem>
                      <SelectItem value="Watch">Watch</SelectItem>
                      <SelectItem value="At Risk">At Risk</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className="md:col-span-2 lg:col-span-3">
                  <FormLabel>Residential Address</FormLabel>
                  <FormControl>
                    <Input placeholder="123 Academic Way, Knowledge City, EDU 456" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button 
            type="submit" 
            className="flex-1 h-12 text-lg font-bold shadow-lg shadow-primary/20" 
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                Saving Data...
              </>
            ) : (
              studentId ? "Update Student Profile" : "Enroll Student into EduConnect"
            )}
          </Button>
          <Button 
            type="button" 
            variant="outline" 
            className="h-12 px-8 font-bold"
            onClick={() => router.back()}
          >
            Cancel
          </Button>
        </div>
      </form>
    </Form>
  );
}
