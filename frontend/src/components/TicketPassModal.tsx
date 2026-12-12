import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Download,
  MapPin,
  Printer,
  Ticket,
  X,
  XCircle,
} from 'lucide-react';
import type { BookingItem } from '../types';
import { formatINR } from '../utils/formatCurrency';

interface TicketPassModalProps {
  booking: BookingItem | null;
  onClose: () => void;
  onCancelBooking?: (booking: BookingItem) => Promise<void>;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + (line ? ' ' : '') + words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
  }
  return currentY;
}

export const TicketPassModal: React.FC<TicketPassModalProps> = ({
  booking,
  onClose,
  onCancelBooking,
}) => {
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  useEffect(() => {
    setActionNotice(null);
    setConfirmCancel(false);
    setCancelError(null);
  }, [booking?.id]);

  // Deterministic 9x9 QR-like matrix derived from confirmationCode
  const qrCells = useMemo(() => {
    if (!booking) return [];
    const seedStr = `${booking.confirmationCode}-${booking.eventId}-${booking.tickets}`;
    const size = 9;
    const grid: boolean[] = [];
    for (let i = 0; i < size * size; i++) {
      const r = Math.floor(i / size);
      const c = i % size;
      const inTopLeft = r < 3 && c < 3;
      const inTopRight = r < 3 && c >= size - 3;
      const inBottomLeft = r >= size - 3 && c < 3;
      if (inTopLeft || inTopRight || inBottomLeft) {
        const isEdge =
          r === 0 ||
          r === 2 ||
          r === size - 1 ||
          r === size - 3 ||
          c === 0 ||
          c === 2 ||
          c === size - 1 ||
          c === size - 3;
        const isCenter =
          (r === 1 && c === 1) ||
          (r === 1 && c === size - 2) ||
          (r === size - 2 && c === 1);
        grid.push(isEdge || isCenter);
      } else {
        const charCode = seedStr.charCodeAt(i % seedStr.length);
        grid.push((charCode * (i + 7)) % 11 > 4);
      }
    }
    return grid;
  }, [booking]);

  if (!booking) return null;

  const canCancel =
    Boolean(onCancelBooking) &&
    booking.status === 'confirmed' &&
    new Date(booking.eventDateTime).getTime() > Date.now();

  const downloadPngTicket = () => {
    const width = 880;
    const height = 1040;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#F8F7F3';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#DDE2EA';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(40, 40, width - 80, height - 80, 28);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#294C83';
    ctx.beginPath();
    ctx.roundRect(40, 40, width - 80, 110, [28, 28, 0, 0]);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('EVENTRA Digital E-Ticket', 84, 106);

    ctx.fillStyle = booking.status === 'confirmed' ? '#DDF3E4' : '#FCE4E4';
    ctx.beginPath();
    ctx.roundRect(width - 245, 72, 165, 44, 22);
    ctx.fill();
    ctx.fillStyle = booking.status === 'confirmed' ? '#14532D' : '#7F1D1D';
    ctx.font = 'bold 20px "Lato", sans-serif';
    ctx.fillText(
      booking.status === 'confirmed' ? 'CONFIRMED' : 'CANCELLED',
      width - 218,
      101
    );

    ctx.fillStyle = '#C6A76B';
    ctx.font = 'bold 20px "Lato", sans-serif';
    ctx.fillText(
      `${booking.eventCategory.toUpperCase()} · ${booking.eventCode}`,
      84,
      205
    );

    ctx.fillStyle = '#303846';
    ctx.font = 'bold 38px "Plus Jakarta Sans", sans-serif';
    const lastTitleY = wrapCanvasText(
      ctx,
      booking.eventName,
      84,
      260,
      width - 168,
      46
    );

    ctx.fillStyle = '#5B6270';
    ctx.font = '24px "Lato", sans-serif';
    ctx.fillText(`Date: ${booking.eventDateLabel}`, 84, lastTitleY + 66);
    ctx.fillText(`Venue: ${booking.eventVenue}`, 84, lastTitleY + 106);

    ctx.strokeStyle = '#DDE2EA';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(84, lastTitleY + 150);
    ctx.lineTo(width - 84, lastTitleY + 150);
    ctx.stroke();
    ctx.setLineDash([]);

    const boxTop = lastTitleY + 188;
    ctx.fillStyle = '#F8F7F3';
    ctx.strokeStyle = '#DDE2EA';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(84, boxTop, width - 168, 300, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#818896';
    ctx.font = 'bold 18px "Lato", sans-serif';
    ctx.fillText('TICKET HOLDER', 116, boxTop + 52);
    ctx.fillStyle = '#303846';
    ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(booking.holderName, 116, boxTop + 88);

    ctx.fillStyle = '#818896';
    ctx.font = 'bold 18px "Lato", sans-serif';
    ctx.fillText('ADMITS', 116, boxTop + 146);
    ctx.fillText('TOTAL PAID', 300, boxTop + 146);
    ctx.fillStyle = '#303846';
    ctx.font = 'bold 24px "Plus Jakarta Sans", "Noto Sans", sans-serif';
    ctx.fillText(
      `${booking.tickets} ${booking.tickets === 1 ? 'Guest' : 'Guests'}`,
      116,
      boxTop + 180
    );
    ctx.fillText(formatINR(booking.totalPrice), 300, boxTop + 180);

    ctx.fillStyle = '#818896';
    ctx.font = 'bold 18px "Lato", sans-serif';
    ctx.fillText('CONFIRMATION CODE', 116, boxTop + 236);
    ctx.fillStyle = '#294C83';
    ctx.font = 'bold 28px "Source Code Pro", monospace';
    ctx.fillText(booking.confirmationCode, 116, boxTop + 272);

    const qrBoxSize = 200;
    const qrX = width - 116 - qrBoxSize;
    const qrY = boxTop + 50;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#DDE2EA';
    ctx.beginPath();
    ctx.roundRect(qrX, qrY, qrBoxSize, qrBoxSize, 16);
    ctx.fill();
    ctx.stroke();

    const cellPad = 20;
    const cellSize = (qrBoxSize - cellPad * 2) / 9;
    ctx.fillStyle = '#294C83';
    qrCells.forEach((filled, idx) => {
      if (!filled) return;
      const r = Math.floor(idx / 9);
      const c = idx % 9;
      ctx.beginPath();
      ctx.roundRect(
        qrX + cellPad + c * cellSize + 1,
        qrY + cellPad + r * cellSize + 1,
        cellSize - 2,
        cellSize - 2,
        2
      );
      ctx.fill();
    });

    ctx.fillStyle = '#818896';
    ctx.font = '18px "Lato", sans-serif';
    ctx.fillText(
      'Present this digital pass at venue check-in. Powered by EVENTRA Ticketing.',
      84,
      height - 76
    );

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `EVENTRA-Ticket-${booking.confirmationCode}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintPass = () => {
    setActionNotice(null);
    const inIframe = (() => {
      try {
        return window.self !== window.top;
      } catch {
        return true;
      }
    })();

    try {
      window.print();
    } catch {
      
    }

    if (inIframe) {
      downloadPngTicket();
      setActionNotice(
        'Embedded preview may block browser print dialogs—your printable E-Ticket PNG was downloaded automatically.'
      );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="eticket-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 backdrop-blur-[2px] p-4 print:static print:bg-white print:p-0 print:block"
    >
      <div
        id="printable-eticket"
        className="bg-surface-container-lowest border border-outline rounded-2xl shadow-xl max-w-md w-full overflow-hidden print:shadow-none print:border-2 print:border-primary print:mx-auto"
      >
        <div className="bg-primary text-on-primary px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ticket className="w-5 h-5" aria-hidden="true" />
            <span
              id="eticket-modal-title"
              className="font-headline text-base font-semibold tracking-tight"
            >
              EVENTRA Digital E-Ticket
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close e-ticket"
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer print:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="font-label text-xs font-semibold text-champagne-gold uppercase tracking-wider">
                {booking.eventCategory} · {booking.eventCode}
              </span>
              <h2 className="font-headline text-xl font-bold text-on-surface mt-1">
                {booking.eventName}
              </h2>
            </div>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-label text-xs font-semibold shrink-0 ${
                booking.status === 'confirmed'
                  ? 'bg-success text-on-success'
                  : 'bg-error text-on-error'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {booking.status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
              </span>
            </span>
          </div>

          <div className="space-y-2 text-sm text-on-surface-variant border-y border-dashed border-outline py-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span>{booking.eventDateLabel}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span>{booking.eventVenue}</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 bg-surface p-4 rounded-xl border border-outline">
            <div className="space-y-2">
              <div>
                <p className="font-label text-xs text-muted-grey">Ticket Holder</p>
                <p className="font-headline text-sm font-semibold text-on-surface">
                  {booking.holderName}
                </p>
              </div>
              <div className="flex items-center gap-5">
                <div>
                  <p className="font-label text-xs text-muted-grey">Admits</p>
                  <p className="font-headline text-sm font-semibold text-on-surface tabular-nums">
                    {booking.tickets}{' '}
                    {booking.tickets === 1 ? 'Guest' : 'Guests'}
                  </p>
                </div>
                <div>
                  <p className="font-label text-xs text-muted-grey">Total Paid</p>
                  <p className="font-headline text-sm font-semibold text-on-surface tabular-nums">
                    {formatINR(booking.totalPrice)}
                  </p>
                </div>
              </div>
              <div>
                <p className="font-label text-xs text-muted-grey">
                  Confirmation Code
                </p>
                <p className="font-mono text-sm font-semibold text-primary tracking-wider">
                  {booking.confirmationCode}
                </p>
              </div>
            </div>

            <div className="bg-white p-2.5 rounded-xl border border-outline shrink-0">
              <svg
                width="84"
                height="84"
                viewBox="0 0 90 90"
                aria-label={`Decorative ticket pass pattern for ${booking.confirmationCode}`}
              >
                {qrCells.map((filled, idx) => {
                  if (!filled) return null;
                  const r = Math.floor(idx / 9);
                  const c = idx % 9;
                  return (
                    <rect
                      key={idx}
                      x={c * 10 + 1}
                      y={r * 10 + 1}
                      width="8"
                      height="8"
                      rx="1.5"
                      fill="#294C83"
                    />
                  );
                })}
              </svg>
            </div>
          </div>

          {actionNotice && (
            <div
              role="status"
              className="p-3 rounded-xl bg-primary-container/60 text-on-primary-container text-xs font-body print:hidden"
            >
              {actionNotice}
            </div>
          )}

          {cancelError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-error text-on-error text-xs font-body print:hidden"
            >
              {cancelError}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 print:hidden">
            <button
              type="button"
              onClick={handlePrintPass}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-outline text-on-surface hover:bg-surface-container-low font-headline text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>Print Pass</span>
            </button>
            <button
              type="button"
              onClick={() => {
                downloadPngTicket();
                setActionNotice('E-Ticket PNG downloaded.');
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-outline text-primary hover:bg-primary-container/30 font-headline text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmCancel(false);
                setCancelError(null);
                onClose();
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-hover font-headline text-sm font-semibold transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>

          {canCancel && onCancelBooking && (
            <div className="pt-2 border-t border-outline-variant print:hidden">
              {!confirmCancel ? (
                <button
                  type="button"
                  onClick={() => {
                    setCancelError(null);
                    setConfirmCancel(true);
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-headline font-semibold text-on-surface-variant hover:text-on-error hover:bg-error/40 transition-colors cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Cancel Reservation &amp; Release Seats</span>
                </button>
              ) : (
                <div className="p-3 rounded-xl bg-error/50 border border-on-error/20 flex items-center justify-between gap-3">
                  <p className="font-body text-xs font-semibold text-on-error">
                    Cancel booking and release {booking.tickets}{' '}
                    {booking.tickets === 1 ? 'seat' : 'seats'}?
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={cancelling}
                      onClick={async () => {
                        setCancelling(true);
                        setCancelError(null);
                        try {
                          await onCancelBooking(booking);
                          setConfirmCancel(false);
                        } catch (err) {
                          setCancelError(
                            err instanceof Error
                              ? err.message
                              : 'Failed to cancel reservation.'
                          );
                        } finally {
                          setCancelling(false);
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-on-error text-white font-headline text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {cancelling ? 'Cancelling...' : 'Confirm'}
                    </button>
                    <button
                      type="button"
                      disabled={cancelling}
                      onClick={() => setConfirmCancel(false)}
                      className="px-3 py-1.5 rounded-lg bg-white text-on-surface border border-outline font-headline text-xs font-semibold cursor-pointer"
                    >
                      Keep
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
