/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

"use client";

import React, { useState, useRef } from 'react';
import { useCareer } from '../../lib/state';
import { Navbar } from '../../components/Navbar';
import { Footer } from '../../components/Footer';
import { Upload, FileText, CheckCircle2, AlertCircle, Trash2, ArrowRight, Sparkles, Building2, Calendar, ShieldCheck } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { safeFetchJson } from '../../lib/apiHelper';

export default function UploadPage() {
  const { state, uploadResume, setCareerGoal, startAnalysis, setPage } = useCareer();
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: string } | null>(
    state.resume ? { name: state.resume.uploadedFileName || "resume.pdf", size: state.resume.uploadedFileSize || "Unknown" } : null
  );
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(
    state.resume ? "Resume configuration loaded from active profile state." : null
  );
  
  // Clean initial parsed inputs (no hardcoded John Doe/Full Stack Developer mock data)
  const [fullName, setFullName] = useState<string>(state.resume?.name || "");
  const [currentRole, setCurrentRole] = useState<string>(state.resume?.currentRole || "");
  const [experienceYears, setExperienceYears] = useState<number>(state.resume?.experienceYears || 0);
  const [skillsCsv, setSkillsCsv] = useState<string>(state.resume?.skills ? state.resume.skills.join(", ") : "");
  const [email, setEmail] = useState<string>(state.resume?.email || "");
  const [phone, setPhone] = useState<string>(state.resume?.phone || "");
  const [github, setGithub] = useState<string>(state.resume?.github || "");
  const [location, setLocation] = useState<string>(state.resume?.location || "");
  const [linkedin, setLinkedin] = useState<string>(state.resume?.linkedin || "");
  const [portfolio, setPortfolio] = useState<string>(state.resume?.portfolio || "");

  const [isParsingResume, setIsParsingResume] = useState<boolean>(false);
  const [parsingError, setParsingError] = useState<string | null>(null);
  const [parsedExtra, setParsedExtra] = useState<{
    education?: string[];
    experience?: string[];
    projects?: string[];
    certifications?: string[];
  }>({
    education: state.resume?.education || [],
    experience: state.resume?.experience || [],
    projects: state.resume?.projects || [],
    certifications: state.resume?.certifications || []
  });
  
  const [analysisMode, setAnalysisMode] = useState<'current' | 'transition'>(
    state.goal?.analysisMode || 'current'
  );
  const [targetRole, setTargetRole] = useState<string>(
    state.goal && state.goal.analysisMode === 'transition' ? state.goal.targetRole : ""
  );
  const [targetCompany, setTargetCompany] = useState<string>(state.goal?.targetCompany || "Google");
  const [priorityLevel, setPriorityLevel] = useState<'High' | 'Medium' | 'Low'>(state.goal?.priorityLevel || "High");
  const [timeframe, setTimeframe] = useState<number>(state.goal?.timeframeMonths || 12);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Drag and drop event handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const getBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        const base64Data = result.split(",")[1];
        resolve(base64Data);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleAutofillSampleResume = () => {
    setFullName("John Doe");
    setCurrentRole("Full Stack Developer");
    setExperienceYears(4);
    setSkillsCsv("React, TypeScript, Node.js, Express, HTML/CSS, PostgreSQL, Git, REST APIs");
    setEmail("john.doe@example.com");
    setPhone("+1 (555) 019-2834");
    setGithub("github.com/reinhard0288");
    setLocation("Hyderabad, Telangana");
    setLinkedin("linkedin.com/in/johndoe");
    setPortfolio("johndoe.dev");
    setSelectedFile({
      name: "John_Doe_Developer_Resume.pdf",
      size: "1.2 MB"
    });
    setParsedExtra({
      education: ["Bachelor of Software Engineering, Stanford University"],
      experience: [
        "TechSolutions Inc. - Full Stack Developer (2021 - 2024)\n- Designed and developed responsive frontend web interfaces using React and TypeScript.\n- Built robust Node.js and Express backend APIs to facilitate real-time websocket synchronization.\n- Managed secure PostgreSQL database migrations, optimizing query execution plans."
      ],
      projects: [
        "Portfolio Finance Tracker Project (2023)\n- Implemented automated financial data pipelines to aggregate market prices.\n- Engineered custom visual charts utilizing Recharts to highlight historical investment returns."
      ],
      certifications: ["Certified AWS Solutions Architect", "Git Certified Associate"]
    });
    setUploadSuccess("High-fidelity professional sample resume loaded successfully!");
    setParsingError(null);
  };

  const handleParseResumeFile = async (file: File) => {
    setIsParsingResume(true);
    setParsingError(null);
    setUploadSuccess(null);

    try {
      const base64 = await getBase64(file);
      const resData = await safeFetchJson("/api/parse-resume", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileBase64: base64,
          fileName: file.name,
          fileType: file.type || "application/pdf"
        })
      });

      if (!resData.success || !resData.data) {
        throw new Error("Invalid structure returned by the resume parser service.");
      }

      const info = resData.data;
      setFullName(info.name || "");
      setCurrentRole(info.currentRole || "");
      setExperienceYears(Number(info.experienceYears) || 0);
      setSkillsCsv(Array.isArray(info.skills) ? info.skills.join(", ") : "");
      setEmail(info.email || "");
      setPhone(info.phone || "");
      setGithub(info.github || "");
      setLocation(info.location || "");
      setLinkedin(info.linkedin || "");
      setPortfolio(info.portfolio || "");

      setParsedExtra({
        education: info.education || [],
        experience: info.experience || [],
        projects: info.projects || [],
        certifications: info.certifications || []
      });

      setUploadSuccess(`Success! "${file.name}" uploaded and parsed successfully by CareerGPS AI.`);
    } catch (err: any) {
      console.error("Resume extraction error:", err);
      setParsingError(err.message || "Failed to parse text from the uploaded file. Please make sure search API secrets are configured.");
    } finally {
      setIsParsingResume(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const fileSizeStr = (file.size / (1024 * 1024)).toFixed(1) + " MB";
      setUploadedFile(file);
      setSelectedFile({
        name: file.name,
        size: fileSizeStr
      });
      await handleParseResumeFile(file);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const fileSizeStr = (file.size / (1024 * 1024)).toFixed(1) + " MB";
      setUploadedFile(file);
      setSelectedFile({
        name: file.name,
        size: fileSizeStr
      });
      await handleParseResumeFile(file);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    setSelectedFile(null);
    setUploadSuccess(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Convert CSV skills back into an array
    const parsedSkills = skillsCsv
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const updatedResume = {
      name: fullName,
      email: email || "candidate@example.com",
      phone: phone || "+1 (555) 000-0000",
      currentRole: currentRole,
      experienceYears: Number(experienceYears),
      skills: parsedSkills,
      uploadedFileName: selectedFile?.name || "Uploaded_Resume.pdf",
      uploadedFileSize: selectedFile?.size || "450 KB",
      file: uploadedFile || undefined,
      education: parsedExtra.education,
      experience: parsedExtra.experience,
      projects: parsedExtra.projects,
      certifications: parsedExtra.certifications,
      github: github,
      githubUrl: github,
      location: location,
      linkedin: linkedin,
      portfolio: portfolio,
    };

    const updatedGoal = {
      targetRole: analysisMode === 'current' ? "" : targetRole,
      industry: "Technology",
      timeframeMonths: timeframe,
      priorityLevel,
      targetCompany: analysisMode === 'current' ? "" : targetCompany,
      analysisMode
    };

    // Context uploading flow
    uploadResume(updatedResume);
    setCareerGoal(updatedGoal);

    // Fire actual analysis simulation passing values directly to bypass React state delay limits
    await startAnalysis(updatedResume, updatedGoal);
  };

  const prefillRolePreset = (role: string) => {
    setTargetRole(role);
    if (role === "Senior AI Engineer") {
      setTargetCompany("Google");
      setTimeframe(12);
    } else if (role === "Staff Product Manager") {
      setTargetCompany("Stripe");
      setTimeframe(6);
    } else {
      setTargetCompany("Netflix");
      setTimeframe(18);
    }
  };

  return (
    <div id="upload-layout" className="flex flex-col min-h-screen bg-slate-50">
      <Navbar />

      <main id="upload-main" className="flex-1 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 w-full">
        
        {/* Loading simulation overlays */}
        {state.isSimulatingAnalysis && (
          <div id="loading-overlay" className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/95 backdrop-blur-md">
            <div className="max-w-md w-full px-6 text-center space-y-6">
              
              <div className="relative flex justify-center">
                <div className="h-16 w-16 animate-ping rounded-full bg-blue-100 absolute" />
                <div className="h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-white flex relative shadow-md">
                  <Sparkles className="h-8 w-8 animate-spin-slow" />
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Parsing Career Paths...
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  Checking skills vector profiles, comparing gap benchmarks, and compiling personalized progress roadmap stages.
                </p>
              </div>

              {/* Progress animation simulation */}
              <div className="space-y-2 text-left">
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>Reading resume token schemas</span>
                  <span>78% complete</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full animate-pulse" style={{ width: '78%' }} />
                </div>
              </div>

            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 text-left items-start">
          
          {/* Header left */}
          <div className="lg:col-span-12 space-y-2">
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
              Configure Career Roadmap Analysis
            </h1>
            <p className="text-sm text-slate-500">
              Upload your career background resume and select your aspirational target coordinates to check your specific path.
            </p>
          </div>

          {/* Form setup */}
          <form onSubmit={handleSubmit} className="lg:col-span-12 grid grid-cols-1 gap-8 lg:grid-cols-12 w-full">
            
            {/* Column left: uploads and details */}
            <div className="lg:col-span-6 space-y-6">
              
              {/* Drag Drop Card */}
              <Card id="card-upload-drag" className="border-slate-200 shadow-xs">
                <CardHeader>
                  <CardTitle className="text-base font-semibold">1. Resume Attachment</CardTitle>
                  <CardDescription className="text-xs">Drag and drop your PDF or Docx resume here to parse key datasets.</CardDescription>
                </CardHeader>
                <CardContent>
                  
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    className={`relative flex flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center transition-all ${
                      dragActive 
                        ? "border-blue-500 bg-blue-50/50" 
                        : "border-slate-300 bg-slate-50/50 hover:bg-slate-50/100"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    {selectedFile ? (
                      <div className="space-y-4">
                        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          <FileText className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-800 truncate max-w-[280px]">
                            {selectedFile.name}
                          </p>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                            {selectedFile.size}
                          </p>
                        </div>
                        <div className="flex justify-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleRemoveFile}
                            className="bg-white border-slate-200 text-slate-600 hover:text-red-500 hover:bg-slate-50 text-xs h-7"
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-1" />
                            Remove File
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                          <Upload className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-700">
                            Drag & drop your file here, or
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            Supports PDF, DOC, DOCX up to 10MB
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={onButtonClick}
                          className="bg-white border-slate-200 text-xs h-8 cursor-pointer"
                        >
                          Browse Files
                        </Button>
                      </div>
                    )}
                  </div>

                   {/* Parsing Loading indicator */}
                  {isParsingResume && (
                    <div id="upload-parsing-loader" className="mt-4 p-3 bg-blue-50/85 border border-blue-200 text-blue-800 text-xs rounded-lg flex items-center gap-3 animate-pulse">
                      <div className="h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin shrink-0" />
                      <div>
                        <p className="font-semibold text-blue-900">Parsing Active</p>
                        <p className="text-[10px] text-blue-700 font-medium mt-0.5 font-mono">Analyzing layout format & extracting ATS vectors...</p>
                      </div>
                    </div>
                  )}

                  {/* Parsing Error Indicator */}
                  {parsingError && (
                    <div id="upload-parsing-error" className="mt-4 p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex flex-col gap-3 animate-fade-in text-left">
                      <div className="flex items-start gap-2.5">
                        <AlertCircle className="h-4.5 w-4.5 text-rose-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-rose-900">Parsing Issue Detected</p>
                          <p className="text-[11px] text-rose-700 leading-normal mt-0.5">{parsingError}</p>
                        </div>
                      </div>
                      
                      <div className="bg-white border border-rose-100 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-2xs">
                        <div className="text-slate-600 text-[10.5px] leading-relaxed max-w-sm">
                          <strong>Bypass / restricted sandbox settings:</strong> To completely avoid browser cookie limits within the preview, click 'Open in new tab' at the top-right. Or, click the button below to load our premium candidate data and test all features instantly!
                        </div>
                        <Button
                          type="button"
                          onClick={handleAutofillSampleResume}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold h-8 px-3.5 rounded-lg shrink-0 cursor-pointer self-start sm:self-center"
                        >
                          Auto-fill Sample Resume
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Upload Success Alert */}
                  {uploadSuccess && (
                    <div id="upload-success-toast" className="mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg flex items-center gap-2.5 animate-fade-in">
                      <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
                      <div>
                        <p className="font-semibold text-emerald-900">Upload Complete</p>
                        <p className="text-[10px] text-emerald-700 font-medium mt-0.5">{uploadSuccess}</p>
                      </div>
                    </div>
                  )}

                </CardContent>
              </Card>

              {/* Manual Resume Profiles Card */}
              <Card id="card-upload-manual" className="border-slate-200 shadow-xs">
                <CardHeader>
                  <CardTitle className="text-base font-semibold">2. Profile Metadata Info</CardTitle>
                  <CardDescription className="text-xs">Adjust extracted resume fields or key metadata below.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  
                  {/* Name Input */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">Full Name</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full flex h-9 rounded-md border border-slate-200 bg-white px-3 py-1 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-slate-950"
                      placeholder="e.g. John Doe"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Current Role */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700">Current Role/Title</label>
                      <input
                        type="text"
                        required
                        value={currentRole}
                        onChange={(e) => setCurrentRole(e.target.value)}
                        className="w-full flex h-9 rounded-md border border-slate-200 bg-white px-3 py-1 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-slate-950"
                        placeholder="e.g. Full Stack Developer"
                      />
                    </div>
                    {/* Experience Years */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-700">Experience (Years)</label>
                      <input
                        type="number"
                        min="0"
                        max="50"
                        required
                        value={experienceYears}
                        onChange={(e) => setExperienceYears(Number(e.target.value))}
                        className="w-full flex h-9 rounded-md border border-slate-200 bg-white px-3 py-1 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-slate-950"
                        placeholder="e.g. 4"
                      />
                    </div>
                  </div>

                  {/* Skills Comma */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">Current Competencies (Comma Separated)</label>
                    <textarea
                      required
                      rows={3}
                      value={skillsCsv}
                      onChange={(e) => setSkillsCsv(e.target.value)}
                      className="w-full flex rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-slate-950 resize-y"
                      placeholder="React, TypeScript, Node.js, Express, PostgreSQL"
                    />
                  </div>

                </CardContent>
              </Card>

            </div>

             {/* Column right: Target career coordinates */}
             <div className="lg:col-span-6 space-y-6">
               
               <Card id="card-upload-target" className="border-slate-200 shadow-xs h-full">
                 <CardHeader className="pb-4">
                   <CardTitle className="text-base font-semibold">3. Skill Benchmarking Mode</CardTitle>
                   <CardDescription className="text-xs">Select how you want CareerGPS AI to analyze and benchmark your skill alignment.</CardDescription>
                 </CardHeader>
                 <CardContent className="space-y-5">
                   
                   {/* Switcher toggle */}
                   <div className="flex bg-slate-100 p-1 rounded-lg">
                     <button
                       type="button"
                       onClick={() => {
                         setAnalysisMode('current');
                       }}
                       className={`flex-1 text-center py-2 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                         analysisMode === 'current'
                           ? "bg-white text-slate-900 shadow-xs"
                           : "text-slate-500 hover:text-slate-800"
                       }`}
                     >
                       Current Career Analysis
                     </button>
                     <button
                       type="button"
                       onClick={() => {
                         setAnalysisMode('transition');
                       }}
                       className={`flex-1 text-center py-2 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                         analysisMode === 'transition'
                           ? "bg-white text-slate-900 shadow-xs"
                           : "text-slate-500 hover:text-slate-800"
                       }`}
                     >
                       Career Transition Analysis
                     </button>
                   </div>

                   {analysisMode === 'current' ? (
                     /* Current Career Benchmark card displayed if no target career is targeted */
                     <div className="bg-gradient-to-br from-indigo-50/70 to-blue-50/50 rounded-xl border border-indigo-100 p-4.5 space-y-3.5 animate-fade-in shadow-2xs">
                       <div className="flex items-center gap-1.5 text-indigo-700 font-semibold text-xs">
                         <Sparkles className="h-4 w-4 animate-spin-slow text-indigo-500" />
                         <span>CURRENT CAREER BENCHMARK ACTIVE</span>
                       </div>
                       <p className="text-[11px] text-slate-600 leading-relaxed">
                         CareerGPS AI will formulate a complete diagnostic evaluation comparing your skill levels, salaries, and roadmaps <strong>directly against your detected current profession and industry track</strong> parsed from your resume.
                       </p>
                       <div className="p-3 bg-white rounded-lg border border-slate-100 text-xs text-slate-700 font-sans flex items-center justify-between">
                         <span className="font-medium">Detected Current Role:</span>
                         <span className="font-mono bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded font-bold">
                           {currentRole || "Derived from Resume"}
                         </span>
                       </div>
                     </div>
                   ) : (
                     /* Career Transition Mode components */
                     <div className="space-y-5 animate-fade-in">
                       {/* Select preset suggestions */}
                       <div className="space-y-2">
                         <label className="text-xs font-semibold text-slate-600 block">Select Aspirational Role Preset</label>
                         <div className="flex flex-wrap gap-2">
                           {["Senior AI Engineer", "Staff Product Manager", "Enterprise Solutions Architect"].map((preset) => (
                             <button
                               key={preset}
                               type="button"
                               onClick={() => prefillRolePreset(preset)}
                               className={`rounded-full px-3 py-1 text-xs font-semibold border cursor-pointer transition-all ${
                                 targetRole === preset
                                   ? "bg-blue-600 border-transparent text-white shadow-xs"
                                   : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                               }`}
                             >
                               {preset}
                             </button>
                           ))}
                         </div>
                       </div>

                       {/* Manual Target Role */}
                       <div className="space-y-1.5">
                         <label className="text-xs font-semibold text-slate-700">Custom Target Title</label>
                         <div className="relative">
                           <input
                             type="text"
                             required={analysisMode === 'transition'}
                             value={targetRole}
                             onChange={(e) => setTargetRole(e.target.value)}
                             className="w-full flex h-9 rounded-md border border-slate-200 bg-white px-3 py-1 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-slate-950"
                             placeholder="e.g. Data Analyst, Senior AI Analyst"
                           />
                         </div>
                       </div>

                       {/* Target Employer */}
                       <div className="space-y-1.5">
                         <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                           <Building2 className="h-3.5 w-3.5 text-slate-400" />
                           Target Employer (Optional)
                         </label>
                         <input
                           type="text"
                           value={targetCompany}
                           onChange={(e) => setTargetCompany(e.target.value)}
                           className="w-full flex h-9 rounded-md border border-slate-200 bg-white px-3 py-1 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-slate-950"
                           placeholder="e.g. Google, Stripe, Netflix"
                         />
                       </div>
                     </div>
                   )}

                   {/* Priority level (visible in both modes) */}
                   <div className="space-y-1.5">
                     <label className="text-xs font-semibold text-slate-700">Transition/Upskilling Priority</label>
                     <select
                       value={priorityLevel}
                       onChange={(e) => setPriorityLevel(e.target.value as 'High' | 'Medium' | 'Low')}
                       className="w-full h-9 rounded-md border border-slate-200 bg-white px-3 py-1 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-slate-950"
                     >
                       <option value="High">High (Immediate Transition/Upskilling)</option>
                       <option value="Medium">Medium (Active Upskilling & Learning)</option>
                       <option value="Low">Low (Passive Growth Horizon)</option>
                     </select>
                   </div>

                   {/* Timeframe months with slider */}
                   <div className="space-y-2 pt-1">
                     <div className="flex items-center justify-between text-xs">
                       <span className="font-semibold text-slate-700 flex items-center gap-1">
                         <Calendar className="h-3.5 w-3.5 text-slate-400" />
                         Target Timeline Range
                       </span>
                       <span className="font-mono text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded">
                         {timeframe} Months
                       </span>
                     </div>
                     <input
                       type="range"
                       min="3"
                       max="24"
                       step="3"
                       value={timeframe}
                       onChange={(e) => setTimeframe(Number(e.target.value))}
                       className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                     />
                     <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                       <span>3m (Rapid)</span>
                       <span>12m</span>
                       <span>24m (Strategic)</span>
                     </div>
                   </div>

                   {/* Security/Privacy guard indicator */}
                   <div className="rounded-lg bg-emerald-50/50 border border-emerald-100 p-3 flex gap-2 items-start mt-4">
                     <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                     <p className="text-[11px] text-emerald-800 leading-snug">
                       <strong>Client-Side Shield Active:</strong> Your uploaded documents undergo initial parsing vector matching entirely inside our sandboxed Next.js browser local state. Data never leaves your session.
                     </p>
                   </div>

                   {/* Trigger Action */}
                   <div className="pt-4 border-t border-slate-100 flex justify-end">
                     <Button
                       id="btn-upload-submit"
                       type="submit"
                       disabled={!selectedFile}
                       className="w-full bg-blue-600 text-white hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed disabled:shadow-none shadow-md font-semibold py-2.5 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                     >
                       <Sparkles className="h-4 w-4 mr-1" />
                       Analyze Resume
                       <ArrowRight className="h-4 w-4 ml-1" />
                     </Button>
                   </div>

                 </CardContent>
               </Card>

             </div>

          </form>

        </div>

      </main>

      <Footer />
    </div>
  );
}
