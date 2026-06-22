import { QRCodeSVG } from "qrcode.react";

export default function QRComponent() {
  return (
    <div className={`flex gap-1`}>
      <div className="flex flex-col justify-between gap-1">
        <a
          href="https://play.google.com/store/apps/details?id=lms360.edu.vn"
          target="_blank"
          rel="noreferrer"
        >
          <img
            src="/images/google-play-download.png"
            alt="logo"
            className="h-10 w-auto"
          />
        </a>
        <a
          href="https://apps.apple.com/vn/app/lms360/id6475024661?l=vi"
          className="bg-white shadow"
          target="_blank"
          rel="noreferrer"
        >
          <img
            src="/images/app-store-download.png"
            alt="logo"
            className="h-10 w-auto"
          />
        </a>
      </div>
      <div>
        <QRCodeSVG
          value=""
          size={85}
          className="rounded-md border"
          style={{ padding: 2 }}
        />
      </div>
    </div>
  );
}
