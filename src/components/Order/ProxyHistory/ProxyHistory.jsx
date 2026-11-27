//React
import { useState, useEffect, useRef } from "react";

//Services
import {
  getProxyMetaData,
  getMyActiveProxies,
  changeAuth,
  replaceIps,
  renewProxyOrder,
} from "../../../services/Proxy/ProxyService";

//Helper
import { FormatterHelper } from "../../../helper/FormatterHelper";
import { copyAndDownloadTextFile } from "../../../helper/UtilityHelper";

//Toaster
import { errorToast, successTaost } from "../../../helper/Toaster";

//Modal Keys
import { modalKeys } from "../../../data/Static";

//Modals
import { ProxyAuthChangeModal } from "../../Helper/Modals/Proxy/ProxyAuthChangeModal";
import { ProxyIpConfirm } from "../../Helper/Modals/Proxy/ProxyIpConfirm";
import AttachmentNudgeModal from "../../Helper/Modals/Proxy/AttachmentNudgeModal";
import { ProxyExtendModal } from "../../Helper/Modals/Proxy/ProxyExtendModal";

//Components
import { ProxyOrderGroup } from "../../Helper/Proxy/ProxyOrderGroup";

//Paginations
import Paginations from "../../Shared/Pagination";

//Hooks
import { useDebouncedValue } from "../../../hooks/useDebouncedValue";

//Css
import "./ProxyHistory.css";
import Modal from "@mui/material/Modal";

export default function ProxyHistory({
  fetchActiveProxies = getMyActiveProxies,
  pageTitle = "My Active Proxies",
  pageSubtitle = "View your purchased active proxies",
  showUserInfo = false,
  showActions = true,
  searchPlaceholder = "Search IP, order, login…",
}) {
  //Data
  const [myActiveProxies, setMyActiveProxies] = useState([]);
  const [metaData, setMetaData] = useState([]);
  const [myProxyAuth, setMyProxyAuth] = useState({
    orderNumber: "",
    baseOrderNumber: "",
    login: "",
    password: "",
    authIp: "",
  });

  const [extendTarget, setExtendTarget] = useState(null);
  const [replaceTarget, setReplaceTarget] = useState(null);

  //Loading
  const [isLoading, setIsLoading] = useState(false);
  const [isChangingAuth, setIsChangingAuth] = useState(false);
  const [isReplacingIps, setIsReplacingIps] = useState(false);
  const [isExtendingProxy, setIsExtedingProxy] = useState(false);

  //Pagination
  const [count, setCount] = useState(0);
  const [pageNo, setPageNo] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  //filter — input updates immediately; API uses debounced value
  const [filters, setFilters] = useState({
    keyword: "",
  });
  const debouncedKeyword = useDebouncedValue(filters.keyword, 350);
  const isFirstDebouncedKeyword = useRef(true);

  //Modals
  const [modals, setModals] = useState(null);
  const [showAttachmentNudge, setShowAttachmentNudge] = useState(false);
  const [pendingReplaceRequest, setPendingReplaceRequest] = useState(null);
  const [attachmentGuideSignal, setAttachmentGuideSignal] = useState(0);

  //Fetch active proxies
  const fetchMyActiveProxies = async () => {
    setIsLoading(true);
    try {
      const res = await fetchActiveProxies({
        pageNo,
        pageSize,
        filters: { ...filters, keyword: debouncedKeyword },
      });
      setMyActiveProxies(res.data.items ?? []);
      setCount(res.data.count ?? 0);
    } catch {
      errorToast("Failed to fetch active proxies.");
    } finally {
      setIsLoading(false);
    }
  };

  //Load Proxy MetaData from the API when the user extend a proxy we need the periods e.g 1 week etc. so the periods    might be different for each proxy type.
  const fetchProxyMetaData = async (proxyType) => {
    let metaData = [];

    try {
      metaData = await getProxyMetaData(proxyType);
    } catch {
      errorToast("Failed to fetch proxy metadata, please try later.");
    } finally {
      setMetaData(metaData);
    }
  };

  // After user stops typing, return to first page (skip initial mount)
  useEffect(() => {
    if (isFirstDebouncedKeyword.current) {
      isFirstDebouncedKeyword.current = false;
      return;
    }
    setPageNo(0);
  }, [debouncedKeyword]);

  useEffect(() => {
    fetchMyActiveProxies();
  }, [pageNo, pageSize, debouncedKeyword]);

  //Set Filter
  function setFilter(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  //Handle Paginations
  const handleChangePage = (event, newPage) => {
    setPageNo(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setPageSize(parseInt(event.target.value, 10));
    setPageNo(0);
  };

  //Handle Actions — row actions pass proxyId; order-level actions pass orderNumber.
  function handleActions(key, idOrOrderNumber) {
    if (key === modalKeys.exportProxy) {
      handleExport(idOrOrderNumber);
      return;
    } else if (key === modalKeys.proxyAuthChange) {
      const order = myActiveProxies.find(
        (x) =>
          x.orderNumber === idOrOrderNumber ||
          x.baseOrderNumber === idOrOrderNumber,
      );
      if (order?.proxies?.some((p) => p.isUptime)) {
        errorToast(
          "Authorization cannot be changed for 100% Uptime proxies.",
        );
        return;
      }
      populateProxyAuthChange(idOrOrderNumber);
    } else if (key === modalKeys.replaceIp) {
      const proxy = myActiveProxies
        .flatMap((x) => x.proxies)
        .find((p) => p.id === idOrOrderNumber);

      if (!proxy?.ip || !proxy?.id || !proxy?.proxyType) {
        errorToast("Cannot replace IP: proxy details are missing.");
        return;
      }

      setReplaceTarget({
        proxyId: proxy.id,
        proxyType: proxy.proxyType,
        oldIp: proxy.ip,
      });
    } else if (key === modalKeys.extendProxy) {
      const proxy = myActiveProxies
        .flatMap((x) => x.proxies)
        .find((p) => p.id === idOrOrderNumber);

      if (!proxy?.id || !proxy?.proxyType) {
        errorToast("Cannot load periods, please contact support team.");
        return;
      }

      if (proxy.isUptime) {
        errorToast(
          "Uptime proxies can't be renewed. Please buy another proxy.",
        );
        return;
      }

      setExtendTarget({
        proxyId: proxy.id,
        proxyType: proxy.proxyType,
      });
      fetchProxyMetaData(proxy.proxyType);
    }
    openModal(key);
  }

  //Handle Export
  function handleExport(orderNumber) {
    const order = myActiveProxies?.find((x) => x.orderNumber === orderNumber);

    if (!order) {
      console.warn("Order not found:", orderNumber);
      return;
    }

    const proxies = order.proxies ?? [];

    if (proxies.length === 0) {
      console.warn("No proxies in order:", orderNumber);
      return;
    }

    const text = proxies
      .map(
        (proxy, idx) =>
          `# Proxy ${idx + 1}
IP:       ${proxy.ip}
HTTP Port:  ${proxy.portHttp}
SOCKS Port: ${proxy.portSocks}
Login:    ${proxy.login || "—"}
Password: ${proxy.password || "—"}
WhiteList IP: ${proxy.authIp || "—"}
Country:  ${proxy.country}
Starts:   ${proxy.startDate}
Expires:  ${proxy.endDate}`,
      )
      .join("\n\n---\n\n");

    const fileContent = `# Order #${orderNumber}
# Total Proxies: ${proxies.length}
# Exported: ${new Date().toLocaleString()}

${"=".repeat(40)}

${text}`;

    copyAndDownloadTextFile(
      `proxies_order_${orderNumber}`,
      fileContent,
      "proxy",
    );
  }

  //Populate modal to change proxy auth
  function populateProxyAuthChange(orderNumber) {
    const order = myActiveProxies?.find((x) => x.orderNumber === orderNumber);
    const proxy = order?.proxies?.[0];

    if (proxy) {
      setMyProxyAuth({
        orderNumber: order.orderNumber ?? orderNumber,
        baseOrderNumber: order.baseOrderNumber ?? "",
        login: proxy.login,
        password: proxy.password,
        authIp: proxy.authIp,
      });
    } else {
      setMyProxyAuth({
        orderNumber: "",
        baseOrderNumber: "",
        login: "",
        password: "",
        authIp: "",
      });
    }
  }
  //Open Modal
  function openModal(key) {
    setModals(key);
  }

  //Close Modal
  function closeModal() {
    setModals(null);
    setShowAttachmentNudge(false);
    setPendingReplaceRequest(null);
    setAttachmentGuideSignal(0);
  }

  //Handle Change Auth
  async function handleChangeAuth(request) {
    setIsChangingAuth(true);

    try {
      let response = await changeAuth(request);
      let responseData = response.data;
      if (response.isSuccess) {
        setModals(null);
        successTaost(response.message);
        setMyActiveProxies((prev) =>
          prev.map((order) => {
            const matchesOrder =
              order.orderNumber === responseData?.orderNumber ||
              order.baseOrderNumber === responseData?.baseOrderNumber;

            if (!matchesOrder) return order;

            return {
              ...order,
              proxies: order.proxies.map((proxy) => ({
                ...proxy,
                ...(responseData.login && { login: responseData.login }),
                ...(responseData.password && {
                  password: responseData.password,
                }),
                ...(responseData.ip !== undefined && responseData.ip !== null
                  ? { authIp: responseData.ip }
                  : {}),
              })),
            };
          }),
        );
      } else {
        errorToast(response.message);
      }
    } catch {
      errorToast("Failed to change proxy auth, please try later.");
    } finally {
      setIsChangingAuth(false);
    }
  }

  //Handle Replace IP
  function buildReplaceFormData(request) {
    const formData = new FormData();
    formData.append("ProxyId", replaceTarget.proxyId);
    formData.append("ProxyType", replaceTarget.proxyType);
    formData.append("OldIp", replaceTarget.oldIp);
    formData.append("IssueType", request.issueType);
    formData.append("Comment", request.comment ?? "");

    (request.attachments ?? []).forEach((file) => {
      formData.append("Attachments", file);
    });

    return formData;
  }

  async function submitReplaceIp(request) {
    if (!replaceTarget?.proxyId || !replaceTarget?.proxyType || !replaceTarget?.oldIp) {
      errorToast("Cannot replace IP: proxy details are missing.");
      return;
    }

    setIsReplacingIps(true);

    try {
      const response = await replaceIps(buildReplaceFormData(request));
      if (response.isSuccess) {
        setModals(null);
        setShowAttachmentNudge(false);
        setPendingReplaceRequest(null);
        setAttachmentGuideSignal(0);
        successTaost(response.message);
      } else {
        errorToast(response.message);
      }
    } catch {
      errorToast("Failed to change ip, please try later.");
    } finally {
      setIsReplacingIps(false);
    }
  }

  function handleReplaceIp(request) {
    if (!replaceTarget?.proxyId || !replaceTarget?.proxyType || !replaceTarget?.oldIp) {
      errorToast("Cannot replace IP: proxy details are missing.");
      return;
    }

    const files = request.attachments ?? [];
    if (files.length === 0) {
      setPendingReplaceRequest(request);
      setShowAttachmentNudge(true);
      return;
    }

    submitReplaceIp(request);
  }

  function handleAddAttachments() {
    setShowAttachmentNudge(false);
    setAttachmentGuideSignal((n) => n + 1);
  }

  async function handleSkipAttachments() {
    setShowAttachmentNudge(false);
    await submitReplaceIp(pendingReplaceRequest);
  }

  //Handle Exptend Proxy
  async function handleExtendProxy(request) {
    if (!extendTarget?.proxyId || !extendTarget?.proxyType) {
      errorToast("Cannot extend proxy: proxy details are missing.");
      return;
    }

    const payload = {
      proxyId: extendTarget.proxyId,
      proxyType: extendTarget.proxyType,
      ...request,
    };

    setIsExtedingProxy(true);

    try {
      let response = await renewProxyOrder(payload);
      if (response.isSuccess) {
        setModals(null);
        successTaost(response.message);
      } else {
        errorToast(response.message);
      }
    } catch {
      errorToast("Failed to extend proxy, please try later.");
    } finally {
      setIsExtedingProxy(false);
    }
  }

  return (
    <>
      <div className="um-page">
        <div className="um-header">
          <div>
            <div className="um-page-title">{pageTitle}</div>
            <div className="um-page-sub">{pageSubtitle}</div>
          </div>
        </div>

        <div className="map__wrap">
          <div className="map__panel-header">
            <div className="map__panel-header-left">
              <span className="map__panel-title">Active Proxies</span>
              <span className="map__panel-count">
                {count} order{count !== 1 ? "s" : ""}
              </span>
            </div>
            <input
              className="adm-search-input map__panel-search"
              placeholder={searchPlaceholder}
              value={filters.keyword}
              onChange={(e) => setFilter("keyword", e.target.value)}
            />
          </div>

          {/* Loading */}
          {isLoading && (
            <div className="ph-state-row">
              <div className="ph-spinner ph-spinner--lg ph-spinner-thick ph-spinner--light" />
              <span className="ph-state-text">Fetching records…</span>
            </div>
          )}

          {/* Empty */}
          {!isLoading && myActiveProxies.length === 0 && (
            <div className="ph-state-row">
              <div className="ph-state-icon">⊟</div>
              <span className="ph-state-text">
                {debouncedKeyword?.trim()
                  ? "No proxies match your search"
                  : "No active proxies yet"}
              </span>
            </div>
          )}

          {/* Order groups */}
          {!isLoading &&
            myActiveProxies.map((order) => (
              <ProxyOrderGroup
                key={order.orderNumber}
                order={order}
                onAction={handleActions}
                showUserInfo={showUserInfo}
                showActions={showActions}
              />
            ))}

          {!isLoading && myActiveProxies.length > 0 && (
            <Paginations
              page={pageNo}
              rowsPerPage={pageSize}
              count={count}
              handleChangePage={handleChangePage}
              handleChangeRowsPerPage={handleChangeRowsPerPage}
            />
          )}
        </div>
      </div>

      {modals === modalKeys.proxyAuthChange && (
        <ProxyAuthChangeModal
          onClose={closeModal}
          onConfirm={handleChangeAuth}
          isChanging={isChangingAuth}
          myProxyAuth={myProxyAuth}
        />
      )}
      {modals === modalKeys.replaceIp && (
        <ProxyIpConfirm
          onClose={closeModal}
          onConfirm={handleReplaceIp}
          isSubmitting={isReplacingIps}
          attachmentGuideSignal={attachmentGuideSignal}
        />
      )}

      {showAttachmentNudge && (
        <AttachmentNudgeModal
          onAddAttachments={handleAddAttachments}
          onSkip={handleSkipAttachments}
        />
      )}

      {modals === modalKeys.extendProxy && (
        <ProxyExtendModal
          metaData={metaData}
          proxyId={extendTarget?.proxyId ?? ""}
          proxyType={extendTarget?.proxyType ?? ""}
          isSubmitting={isExtendingProxy}
          isLoadingPeriods={!metaData}
          onClose={closeModal}
          onConfirm={handleExtendProxy}
        />
      )}
    </>
  );
}
