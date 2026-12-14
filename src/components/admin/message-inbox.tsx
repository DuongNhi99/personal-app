"use client";

import { Archive, ArchiveRestore, Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRouter } from "@/i18n/navigation";
import { deleteMessage, setMessageStatus } from "@/lib/actions/admin/other";
import type { ActionResult } from "@/lib/actions/admin/result";
import { cn } from "@/lib/utils";
import type { ContactMessageRow } from "@/types/database";
import { ConfirmDialog } from "./confirm-dialog";

type Status = ContactMessageRow["status"];
const FILTERS = ["inbox", "new", "archived"] as const;
type Filter = (typeof FILTERS)[number];

export function MessageInbox({ messages }: { messages: ContactMessageRow[] }) {
  const t = useTranslations("admin.messages");
  const ta = useTranslations("admin");
  const format = useFormatter();
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("inbox");
  const [openId, setOpenId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const counts: Record<Filter, number> = {
    inbox: messages.filter((m) => m.status !== "archived").length,
    new: messages.filter((m) => m.status === "new").length,
    archived: messages.filter((m) => m.status === "archived").length,
  };
  const visible = messages.filter((m) => (filter === "inbox" ? m.status !== "archived" : m.status === filter));

  const run = (action: () => Promise<ActionResult>, success?: string) =>
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        toast.error(ta(`errors.${result.error}`));
        return;
      }
      if (success) toast.success(success);
      router.refresh();
    });

  const toggle = (message: ContactMessageRow) => {
    const opening = openId !== message.id;
    setOpenId(opening ? message.id : null);
    if (opening && message.status === "new") run(() => setMessageStatus(message.id, "read"));
  };

  const setStatus = (message: ContactMessageRow, status: Status, success: string) => run(() => setMessageStatus(message.id, status), success);

  return (
    <div className="space-y-4">
      <Tabs value={filter} onValueChange={(value) => setFilter(value as Filter)}>
        <TabsList className="h-auto w-full sm:w-fit">
          {FILTERS.map((f) => (
            <TabsTrigger key={f} value={f} className="min-h-9 px-3 pointer-coarse:min-h-11">
              {t(`filters.${f}`)}
              <span className="text-xs text-muted-foreground">{counts[f]}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {visible.length === 0 ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <ul className="divide-y panel">
          {visible.map((message) => {
            const open = openId === message.id;
            const panelId = `message-${message.id}`;
            return (
              <li key={message.id}>
                <button
                  type="button"
                  onClick={() => toggle(message)}
                  aria-expanded={open}
                  aria-controls={panelId}
                  className="flex w-full items-start gap-3 p-4 text-left hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                >
                  {message.status === "new" ? (
                    <Mail className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  ) : (
                    <MailOpen className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline gap-x-2">
                      <span className={cn("truncate", message.status === "new" && "font-semibold")}>{message.name}</span>
                      <span className="truncate text-xs text-muted-foreground">{message.email}</span>
                    </span>
                    <span className={cn("block truncate text-sm", message.status === "new" ? "text-foreground" : "text-muted-foreground")}>
                      {message.subject}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <time dateTime={message.created_at} className="text-xs text-muted-foreground">
                      {format.dateTime(new Date(message.created_at), { dateStyle: "medium" })}
                    </time>
                    {message.status === "new" && <Badge>{t("status.new")}</Badge>}
                  </span>
                </button>
                {open && (
                  <div id={panelId} className="space-y-4 border-t bg-muted/30 p-4">
                    <dl className="grid grid-cols-1 gap-1 text-sm sm:grid-cols-[8rem_1fr]">
                      <dt className="text-muted-foreground">{t("from")}</dt>
                      <dd className="break-all">
                        {message.name} &lt;{message.email}&gt;
                      </dd>
                      <dt className="text-muted-foreground">{t("received")}</dt>
                      <dd>{format.dateTime(new Date(message.created_at), { dateStyle: "long", timeStyle: "short" })}</dd>
                      <dt className="text-muted-foreground">{t("language")}</dt>
                      <dd className="uppercase">{message.locale}</dd>
                    </dl>
                    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed" lang={message.locale}>
                      {message.message}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        render={<a href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`} />}
                        nativeButton={false}
                      >
                        <Reply aria-hidden />
                        {t("reply")}
                      </Button>
                      {message.status !== "new" && message.status !== "archived" && (
                        <Button size="sm" variant="outline" disabled={isPending} onClick={() => setStatus(message, "new", t("markedUnread"))}>
                          <Mail aria-hidden />
                          {t("markUnread")}
                        </Button>
                      )}
                      {message.status === "archived" ? (
                        <Button size="sm" variant="outline" disabled={isPending} onClick={() => setStatus(message, "read", t("restored"))}>
                          <ArchiveRestore aria-hidden />
                          {t("restore")}
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" disabled={isPending} onClick={() => setStatus(message, "archived", t("archived"))}>
                          <Archive aria-hidden />
                          {t("archive")}
                        </Button>
                      )}
                      <ConfirmDialog
                        trigger={
                          <Button size="sm" variant="outline" className="text-destructive" disabled={isPending}>
                            <Trash2 aria-hidden />
                            {t("delete")}
                          </Button>
                        }
                        title={t("deleteTitle")}
                        description={t("deleteDescription", { name: message.name })}
                        onConfirm={() => run(() => deleteMessage(message.id), t("deleted"))}
                      />
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
