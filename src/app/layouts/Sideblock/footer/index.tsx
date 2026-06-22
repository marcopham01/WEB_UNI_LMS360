import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import VideoModal from "./components/VideoModal";
import { featureDataFooter } from "./footerData";
import QRComponent from "@/app/layouts/Sideblock/footer/components/QRComponent";

export function Footer() {
  const { t } = useTranslation();
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  const handleOpenVideoModal = () => {
    setIsVideoModalOpen(true);
  };

  const handleCloseVideoModal = () => {
    setIsVideoModalOpen(false);
  };

  useEffect(() => {
    const handleOpenVideoModalEvt = () => {
      setIsVideoModalOpen(true);
    };
    window.addEventListener(
      "openAttendanceVideoModal",
      handleOpenVideoModalEvt,
    );
    return () => {
      window.removeEventListener(
        "openAttendanceVideoModal",
        handleOpenVideoModalEvt,
      );
    };
  }, []);

  return (
    <>
      <footer className="relative p-4">
        <div className="absolute inset-0 z-0">
          <img
            src="/images/footer-background.png"
            alt="Footer background"
            style={{ objectFit: "cover", width: "100%", height: "100%" }}
          />
        </div>
        <div className="container-lg relative z-10 flex flex-col">
          <div className="flex flex-col gap-8 md:flex-row">
            <div className="flex w-full flex-col items-center justify-center gap-4 md:w-1/3">
              <div>
                <img
                  src="/images/logo-UNI360.png"
                  alt="logo"
                  style={{ width: "auto", height: "75px" }}
                />
              </div>
              <div className="text-center">
                <p className="font-montserrat text-brandBlue text-[10px] font-bold md:text-xs">
                  {t("footer.setdc.line1")}
                  <br />
                  {t("footer.setdc.line2")}
                </p>
                <p className="font-montserrat text-brandBlue text-[10px] md:text-xs">
                  {t("footer.setdc.partner_line1")}
                  <br className="block sm:hidden md:block" />
                  {t("footer.setdc.partner_line2")}
                </p>
              </div>
            </div>

            <div className="flex w-full flex-col items-center justify-center gap-4 py-4 md:w-1/3">
              <div>
                <img
                  src="/images/logo-khong-nen---color.png"
                  alt="logo"
                  style={{ width: "auto", height: "75px" }}
                />
              </div>
              <div className="text-center">
                <p className="font-montserrat text-brandBlue text-[10px] font-bold md:text-xs">
                  {t("footer.bktech.title")}
                </p>
                <p className="font-montserrat text-brandBlue text-[10px] md:text-xs">
                  {t("footer.bktech.headquarters")}:
                  <a
                    href="https://g.co/kgs/6cvFbhb"
                    className="text-brandBlue"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {" "}
                    {t("footer.bktech.hcm_address")}
                  </a>
                </p>
                <p className="font-montserrat text-brandBlue text-[10px] md:text-xs">
                  {t("footer.phone")}:
                  <a
                    href="tel:(0287)102 0246"
                    className="font-montserrat text-brandBlue"
                  >
                    {" "}
                    (0287)102 0246
                  </a>
                </p>
                <p className="font-montserrat text-brandBlue text-[10px] md:text-xs">
                  {t("footer.bktech.hanoi_branch")}:
                  <a
                    href="https://g.co/kgs/SEu34ht"
                    className="text-brandBlue"
                    target="_blank"
                    rel="noreferrer"
                  >
                    16F DAEHA Business Center,
                    <br className="break-line hidden md:block" /> 360 Kim Mã, Hà
                    Nội
                  </a>
                </p>
                <p className="font-montserrat text-brandBlue text-[10px] md:text-xs">
                  {t("footer.phone")}:
                  <a
                    href="tel:0845698998"
                    className="font-montserrat text-brandBlue"
                  >
                    {" "}
                    084 569 8998
                  </a>
                </p>
              </div>
            </div>

            <div className="flex w-full flex-col items-center justify-center gap-4 md:w-1/3">
              <div>
                <img
                  src="/images/logo-stb.png"
                  alt="logo"
                  style={{ width: "auto", height: "75px" }}
                />
              </div>
              <div className="text-center">
                <p className="font-montserrat text-brandBlue text-[10px] font-bold md:text-xs">
                  {t("footer.stb.line1")}
                  <br />
                  {t("footer.stb.line2")}
                </p>
                <p className="font-montserrat text-brandBlue text-[10px] md:text-xs">
                  {t("footer.stb.provider")}
                </p>
              </div>
            </div>
          </div>

          <div className="my-4 h-px w-full bg-gray-300"></div>

          <div className="footer-section relative grid grid-cols-1 justify-items-center gap-2 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
            {featureDataFooter.map((item, index) => {
              return (
                <div key={index} className="my-2">
                  <div className="h-10">
                    {item.titleComponent ? (
                      item.titleComponent()
                    ) : (
                      <h3 className="text-brandBlue mb-4 text-left text-sm font-bold">
                        {(() => {
                          if (item.titleBreakPoints && item.titleKey) {
                            const baseKey = item.titleKey.replace(
                              /\.title$/,
                              "",
                            );
                            const line1 = t(`${baseKey}.title_line1`, {
                              defaultValue: "",
                            });
                            const line2 = t(`${baseKey}.title_line2`, {
                              defaultValue: "",
                            });
                            if (line1 && line2) {
                              return (
                                <>
                                  <span>{line1}</span>
                                  <br className="block sm:hidden md:block" />
                                  <span>{line2}</span>
                                </>
                              );
                            }
                          }
                          return item.titleKey ? t(item.titleKey) : item.title;
                        })()}
                      </h3>
                    )}
                  </div>
                  <div className="g gap-x-4 gap-y-2 md:gap-1">
                    {item?.items?.map((item2, index2) => {
                      if (item2.type === "link") {
                        return (
                          <div key={index2} className="flex items-start gap-2">
                            {item2.icon && (
                              <img
                                src={item2.icon}
                                alt="icon"
                                className="my-1 size-4"
                              />
                            )}
                            <a
                              href={item2.link || "#"}
                              className="text-brandBlue hover:text-brandBlueLight block py-1 text-justify text-left text-[13px]"
                              target="_blank"
                              rel="noreferrer"
                            >
                              {(() => {
                                if (item2.titleComponent)
                                  return item2.titleComponent();
                                if (item2.titleBreakPoints && item2.titleKey) {
                                  const baseKey = item2.titleKey;
                                  const line1 = t(`${baseKey}_line1`, {
                                    defaultValue: "",
                                  });
                                  const line2 = t(`${baseKey}_line2`, {
                                    defaultValue: "",
                                  });
                                  if (line1 && line2) {
                                    return (
                                      <>
                                        <span>{line1}</span>
                                        <br className="hidden md:block" />
                                        <span>{line2}</span>
                                      </>
                                    );
                                  }
                                }
                                return item2.titleKey
                                  ? t(item2.titleKey)
                                  : item2.title;
                              })()}
                            </a>
                          </div>
                        );
                      } else if (item2.type === "action") {
                        return (
                          <div key={index2} className="flex items-start gap-2">
                            {item2.icon && (
                              <img
                                src={item2.icon}
                                alt="icon"
                                className="my-1 size-4"
                              />
                            )}
                            <button
                              key={index2}
                              onClick={item2.onClick}
                              className="text-brandBlue hover:text-brandBlueLight block w-full py-1 text-justify text-left text-[13px]"
                            >
                              {(() => {
                                if (item2.titleComponent)
                                  return item2.titleComponent();
                                if (item2.titleBreakPoints && item2.titleKey) {
                                  const baseKey = item2.titleKey;
                                  const line1 = t(`${baseKey}_line1`, {
                                    defaultValue: "",
                                  });
                                  const line2 = t(`${baseKey}_line2`, {
                                    defaultValue: "",
                                  });
                                  if (line1 && line2) {
                                    return (
                                      <>
                                        <span>{line1}</span>
                                        <br className="block sm:hidden md:block" />
                                        <span>{line2}</span>
                                      </>
                                    );
                                  }
                                }
                                return item2.titleKey
                                  ? t(item2.titleKey)
                                  : item2.title;
                              })()}
                            </button>
                          </div>
                        );
                      } else if (item2.type === "component") {
                        return (
                          <div key={index2} className="hidden md:block">
                            {item2.component()}
                          </div>
                        );
                      }
                    })}
                  </div>
                </div>
              );
            })}
            <div className="block md:hidden">
              <QRComponent />
            </div>
          </div>

          <div className="line-divider divide-gray-400"></div>

          <div className="my-4 h-px w-full bg-gray-300"></div>

          <div className="flex flex-col justify-center gap-4 px-2 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-montserrat text-brandBlue text-center text-xs md:text-left md:text-sm lg:text-base">
                {t("footer.copyright.line1")}
                <br className="sm:hidden" />
                {t("footer.copyright.line2_part1")} <br className="md:hidden" />
                {t("footer.copyright.line2_part2")}
              </p>
            </div>
            <div className="flex justify-center gap-2">
              <a
                href="https://www.facebook.com/lms360elearning"
                target="_blank"
                rel="noreferrer"
              >
                <img
                  src="/icons/Facebook.svg"
                  alt="facebook"
                  className="size-8"
                />
              </a>
              <a
                href="https://www.youtube.com/@lms360elearning-pg8ps"
                target="_blank"
                rel="noreferrer"
              >
                <img
                  src="/icons/Youtube.svg"
                  alt="youtube"
                  className="size-8"
                />
              </a>
              <a
                href="https://www.tiktok.com/@bk.tech360"
                target="_blank"
                rel="noreferrer"
              >
                <img src="/icons/TikTok.svg" alt="tiktok" className="size-8" />
              </a>
            </div>
          </div>
        </div>
      </footer>
      <VideoModal
        isOpen={isVideoModalOpen}
        onClose={handleCloseVideoModal}
        videoUrl="/videos/attendance-by-cammera.mp4"
      />
    </>
  );
}
