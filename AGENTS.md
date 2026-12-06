<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Enforce case assignment and referral permissions in a database trigger as well as the UI, so direct client updates cannot bypass role restrictions.
- Store graduation as a dedicated case outcome and enforce teacher/VP school scope in the existing case trigger, so clients cannot bypass the permission.
- Generate student codes in a database trigger with protected per-school/class counters so codes stay unique and sequential under concurrent case creation.
