# Try the local school and employer workflows

Start the stack from the repository root with `docker compose up -d --build`. If the database was created on an older branch, apply the template migration once. In PowerShell, run the following from the repository root.

```powershell
Get-Content -Raw db/migrations/001-templates.sql | docker compose exec -T db psql -v ON_ERROR_STOP=1 -U ura -d ura
```

1. In [local sign-in](http://localhost:3000/login), choose **School or course**. Open **Issue certificate**, select **Add PDF design** and upload the [blank school design](blank-school-design.pdf). Position the fields and QR, name the design, then save it. Fill in one synthetic student, review the preview, issue and download the PDF.
2. Open **Class certificates**, select the saved design, and import the [ten-student roster](class-of-ten.csv). Review and issue the class. The ZIP contains the individual files for digital verification. Use the combined PDF to print the class.
3. Open the verification link and drop the original PDF. The file should match. Save an edited copy and check it against the same link. The verifier should report a file mismatch. Printing or re-exporting a PDF can also change its bytes.
4. Drop the [unregistered sample](unregistered-example.pdf) into the [public verifier](http://localhost:3000/v). Use the school portal to register it as an existing PDF under the demo school and check the same file again. On a shared database another tester might already have registered this sample.
5. Sign in as **Employer**. Use codes issued on your own local chain in a CSV or XLSX with columns `code` and `holder_name`, or paste a verification link into a DOCX CV. Import these documents alongside an original certificate PDF. A CV checks its references. A certificate PDF also checks its exact fingerprint. Change a name in the spreadsheet to see the holder mismatch separately from the certificate verdict.
6. To test expiry, issue a certificate with an issue date and expiry date in the past. To test revocation, revoke a different synthetic certificate and reopen its original verification link.
