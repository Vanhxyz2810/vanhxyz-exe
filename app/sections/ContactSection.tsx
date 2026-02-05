"use client";

import { useState } from "react";
import { GlowButton } from "@/components/ui/GlowButton";
import { HexDump } from "@/components/ui/HexDump";
import { contactContent } from "@/data/portfolio-data";
import { copyToClipboard, formatAddress } from "@/lib/utils";

export function ContactSection() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    setIsSubmitting(false);
    setIsSubmitted(true);
    setFormData({ name: "", email: "", subject: "", message: "" });

    // Reset success message after 5 seconds
    setTimeout(() => setIsSubmitted(false), 5000);
  };

  const handleCopyEmail = async () => {
    const success = await copyToClipboard(contactContent.email);
    if (success) {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  return (
    <section
      id="contact"
      className="relative py-20 px-4 sm:px-6 lg:px-8 bg-terminal-bg"
    >
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Section Header */}
        <div className="text-center space-y-4">
          <h2 className="text-3xl sm:text-4xl font-mono font-bold text-text-primary">
            <span className="text-cyber-cyan">SECTION:</span>{" "}
            <span className="text-matrix">.contact</span>
          </h2>
          <p className="text-text-muted font-mono text-sm">
            ; Establish secure communication channel with Vanhxyz
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Left: Contact Info */}
          <div className="space-y-8">
            {/* Direct Email */}
            <div className="border border-terminal-border rounded-lg p-6 bg-terminal-surface/20">
              <h3 className="font-mono text-lg text-cyber-cyan mb-4">
                {contactContent.headline}
              </h3>
              <p className="text-text-secondary mb-6">
                {contactContent.description}
              </p>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-terminal-border rounded-lg bg-terminal-bg">
                  <div>
                    <div className="text-xs text-text-muted font-mono mb-1">
                      Primary Channel
                    </div>
                    <a
                      href={`mailto:${contactContent.email}`}
                      className="font-mono text-matrix hover:text-cyber-cyan transition-colors"
                    >
                      {contactContent.email}
                    </a>
                  </div>
                  <GlowButton
                    variant="cyan"
                    size="sm"
                    onClick={handleCopyEmail}
                  >
                    {copiedEmail ? "Copied!" : "Copy"}
                  </GlowButton>
                </div>
              </div>
            </div>

            {/* What I Do */}
            <div className="border border-terminal-border rounded-lg p-6 bg-terminal-surface/20">
              <h4 className="font-mono text-sm text-text-muted mb-4">
                ; Collaboration Interests
              </h4>
              <ul className="space-y-2 text-sm text-text-secondary">
                <li className="flex items-start gap-2">
                  <span className="text-matrix">→</span>
                  <span>Reverse engineering challenges & CTF teams</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-matrix">→</span>
                  <span>Malware analysis research & reports</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-matrix">→</span>
                  <span>Binary exploitation & vulnerability research</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-matrix">→</span>
                  <span>Teaching & mentoring in cybersecurity</span>
                </li>
              </ul>
            </div>

            {/* Social Links */}
            <div className="border border-terminal-border rounded-lg p-6 bg-terminal-surface/20">
              <h4 className="font-mono text-sm text-text-muted mb-4">
                ; Social Links
              </h4>
              <div className="space-y-3">
                {contactContent.socials.map((social) => (
                  <a
                    key={social.platform}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 border border-terminal-border rounded-lg bg-terminal-bg hover:border-matrix transition-colors group"
                  >
                    {/* Icon */}
                    <div className="w-8 h-8 rounded bg-terminal-surface/50 border border-terminal-border/50 flex items-center justify-center group-hover:border-matrix/50 group-hover:bg-matrix/10 transition-colors">
                      <img 
                        src={social.iconUrl} 
                        alt={social.platform}
                        className="w-5 h-5 object-contain opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all"
                        loading="lazy"
                      />
                    </div>
                    
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="font-mono text-sm text-text-primary group-hover:text-matrix transition-colors truncate">
                        {social.platform}
                      </div>
                      <div className="text-xs text-text-muted truncate">
                        {social.handle}
                      </div>
                    </div>
                    
                    {/* Arrow */}
                    <span className="text-cyber-cyan opacity-0 group-hover:opacity-100 transition-opacity">
                      →
                    </span>
                  </a>
                ))}
              </div>
            </div>

            {/* Status */}
            <div className="border border-terminal-border rounded-lg p-4 bg-terminal-surface/20">
              <div className="flex items-center justify-between">
                <span className="text-sm text-text-muted font-mono">
                  Availability
                </span>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-matrix animate-pulse" />
                  <span className="text-xs font-mono text-matrix">
                    {contactContent.availability}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="border border-terminal-border rounded-lg p-6 bg-terminal-surface/20">
            <div className="flex items-center justify-between mb-6">
              <h4 className="font-mono text-sm text-text-muted">
                ; Send message
              </h4>
              <span className="text-xs font-mono text-text-muted">
                ADDR: {formatAddress(0x0040C000)}
              </span>
            </div>

            {isSubmitted ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-matrix/10 border border-matrix flex items-center justify-center">
                  <span className="text-2xl">✓</span>
                </div>
                <h4 className="font-mono text-lg text-matrix">
                  Message Transmitted!
                </h4>
                <p className="text-sm text-text-muted">
                  Thanks for reaching out! I&apos;ll analyze and respond soon.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {contactContent.formFields.map((field) => (
                  <div key={field.name}>
                    <label
                      htmlFor={field.name}
                      className="block text-xs font-mono text-text-muted mb-2"
                    >
                      {field.label}
                    </label>
                    {field.type === "textarea" ? (
                      <textarea
                        id={field.name}
                        name={field.name}
                        value={formData[field.name as keyof typeof formData]}
                        onChange={handleInputChange}
                        placeholder={field.placeholder}
                        required
                        rows={5}
                        className="w-full px-4 py-3 bg-terminal-bg border border-terminal-border rounded-lg font-mono text-sm text-text-primary placeholder:text-text-muted/50 focus:border-matrix focus:outline-none focus:ring-1 focus:ring-matrix transition-colors resize-none"
                      />
                    ) : (
                      <input
                        id={field.name}
                        name={field.name}
                        type={field.type}
                        value={formData[field.name as keyof typeof formData]}
                        onChange={handleInputChange}
                        placeholder={field.placeholder}
                        required
                        className="w-full px-4 py-3 bg-terminal-bg border border-terminal-border rounded-lg font-mono text-sm text-text-primary placeholder:text-text-muted/50 focus:border-matrix focus:outline-none focus:ring-1 focus:ring-matrix transition-colors"
                      />
                    )}
                  </div>
                ))}

                <div className="pt-4">
                  <GlowButton
                    variant="green"
                    size="lg"
                    onClick={() => {}}
                    className="w-full"
                  >
                    <span className="font-mono">
                      {isSubmitting ? "Transmitting..." : "Send Message"}
                    </span>
                  </GlowButton>
                </div>

                {/* Form Status */}
                <div className="flex items-center justify-between pt-2 text-xs font-mono text-text-muted">
                  <span>Encryption: TLS 1.3</span>
                  <span>
                    Payload: {JSON.stringify(formData).length} bytes
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Hex Footer */}
        <div className="text-center pt-8">
          <HexDump
            data="56 61 6E 68 78 79 7A - Curiosity driven reverse engineer"
            address="0x0040C000"
            bytesPerLine={32}
            showAscii={false}
          />
        </div>
      </div>
    </section>
  );
}
