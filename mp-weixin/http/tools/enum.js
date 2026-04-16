"use strict";
var ResultEnum = /* @__PURE__ */ ((ResultEnum2) => {
  ResultEnum2[ResultEnum2["Success0"] = 0] = "Success0";
  ResultEnum2[ResultEnum2["Success200"] = 200] = "Success200";
  ResultEnum2[ResultEnum2["Error"] = 400] = "Error";
  ResultEnum2[ResultEnum2["Unauthorized"] = 401] = "Unauthorized";
  ResultEnum2[ResultEnum2["Forbidden"] = 403] = "Forbidden";
  ResultEnum2[ResultEnum2["NotFound"] = 404] = "NotFound";
  ResultEnum2[ResultEnum2["MethodNotAllowed"] = 405] = "MethodNotAllowed";
  ResultEnum2[ResultEnum2["RequestTimeout"] = 408] = "RequestTimeout";
  ResultEnum2[ResultEnum2["InternalServerError"] = 500] = "InternalServerError";
  ResultEnum2[ResultEnum2["NotImplemented"] = 501] = "NotImplemented";
  ResultEnum2[ResultEnum2["BadGateway"] = 502] = "BadGateway";
  ResultEnum2[ResultEnum2["ServiceUnavailable"] = 503] = "ServiceUnavailable";
  ResultEnum2[ResultEnum2["GatewayTimeout"] = 504] = "GatewayTimeout";
  ResultEnum2[ResultEnum2["HttpVersionNotSupported"] = 505] = "HttpVersionNotSupported";
  return ResultEnum2;
})(ResultEnum || {});
exports.ResultEnum = ResultEnum;
