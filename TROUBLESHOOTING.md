# Troubleshooting Guide - Server Won't Start

## Most Common Issues & Solutions

### Issue 1: Missing Dependencies
**Error:** Module not found, cannot resolve 'framer-motion', '@dnd-kit/core', etc.

**Solution:**
```bash
npm install
```

Then restart the server:
```bash
npm run dev
```

---

### Issue 2: TypeScript Errors in globals.css
**Error:** Unexpected token '@import', CSS parsing errors

**Solution:** This is normal - the CSS uses Tailwind v4 syntax. Ignore TypeScript warnings in CSS files.

---

### Issue 3: React Hydration Warnings
**Error:** Hydration mismatch, text content does not match

**Solution:** Already fixed with `suppressHydrationWarning` - just refresh the browser.

---

### Issue 4: localStorage Errors
**Error:** localStorage is not defined

**Solution:** Already handled with `mounted` state checks - this is normal during build.

---

### Issue 5: Module Resolution Errors
**Error:** Cannot find module '@/app/components/...'

**Solution:**
Check that tsconfig.json has the correct paths:
```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

---

## Quick Fix Steps

1. **Stop the dev server** (Ctrl+C in terminal)

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Clear Next.js cache:**
   ```bash
   rm -rf .next
   # or on Windows:
   rmdir /s /q .next
   ```

4. **Restart dev server:**
   ```bash
   npm run dev
   ```

5. **Clear browser cache** and refresh (Ctrl+Shift+R or Cmd+Shift+R)

---

## If Errors Persist

Please check the terminal and copy the exact error message. Common patterns:

### Pattern 1: Syntax Error
```
SyntaxError: Unexpected token
```
→ Look for unclosed brackets, missing commas, or mismatched quotes

### Pattern 2: Module Not Found
```
Module not found: Can't resolve 'X'
```
→ Run `npm install X` or check import paths

### Pattern 3: Type Error
```
Type 'X' is not assignable to type 'Y'
```
→ Usually safe to ignore during dev, or add `// @ts-ignore` above the line

---

## Expected Warnings (Safe to Ignore)

- ⚠️ "Fast Refresh had to perform a full reload" - Normal during development
- ⚠️ "Compiled with warnings" from Tailwind CSS - Expected with v4 syntax
- ⚠️ "experimentalWarnings" from Next.js - Safe to ignore

---

## Still Having Issues?

1. Check Node.js version: `node --version` (should be 18+ or 20+)
2. Check npm version: `npm --version` (should be 9+ or 10+)
3. Delete `node_modules` and reinstall:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

---

## Last Resort: Fresh Start

```bash
# Backup your custom code first!
rm -rf node_modules .next package-lock.json
npm install
npm run dev
```
