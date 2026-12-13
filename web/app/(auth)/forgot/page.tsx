"use client";
// Password help. The MVP has no self-service reset by email (no mail service, no reset endpoint), so this page says
// honestly who resets a password, instead of a form that would pretend to send an email.
import Link from "next/link";
import { ArrowLeft, KeyRound, ScanLine } from "lucide-react";
import { useTitle } from "../../issuer/_ui/components";
import { useLang } from "../../issuer/_ui/lang";
import { AuthLayout } from "../AuthLayout";
import { APP_NAME } from "@/lib/brand";

export default function ForgotPage() {
  const { L } = useLang();
  useTitle(L("Rikuperimi i fjalëkalimit", "Password recovery"));
  return (
    <AuthLayout>
      <div className="a-card">
        <span className="u-eyebrow"><KeyRound size={12} aria-hidden />{L("Rikuperimi i fjalëkalimit", "Password recovery")}</span>
        <h1>{L("Keni harruar fjalëkalimin?", "Forgot your password?")}</h1>
        <p className="a-lead">{L(`Llogaritë në ${APP_NAME} menaxhohen nga organizata juaj, prandaj fjalëkalimi rivendoset nga ata, jo me email automatik.`, `${APP_NAME} accounts are managed by your organisation, so a password is reset by them, not by an automatic email.`)}</p>
        <ol className="a-steps">
          <li><span><b>{L("Stafi i institucionit:", "Institution staff:")}</b> {L("kërkojini administratorit të institucionit tuaj një fjalëkalim të ri.", "ask your institution's administrator for a new password.")}</span></li>
          <li><span><b>{L("Administratori i institucionit:", "Institution administrator:")}</b> {L("kontaktoni operatorin e Diplomarkut për institucionin tuaj.", "contact the Diplomark operator for your institution.")}</span></li>
          <li><span><b>{L("Punëdhënësit:", "Employers:")}</b> {L("kontaktoni personin që ju krijoi llogarinë e organizatës.", "contact the person who created your organisation's account.")}</span></li>
        </ol>
        <div className="u-row">
          <Link className="u-btn primary lg" href="/login"><ArrowLeft size={17} aria-hidden />{L("Kthehu te hyrja", "Back to sign in")}</Link>
        </div>
        <div className="a-alt">
          <ScanLine size={18} aria-hidden />
          <p>{L("Verifikimi i një certifikate nuk kërkon llogari.", "Verifying a certificate needs no account.")} <a className="u-link" href="/v">{L("Verifikoni tani", "Verify now")}</a>.</p>
        </div>
      </div>
    </AuthLayout>
  );
}
