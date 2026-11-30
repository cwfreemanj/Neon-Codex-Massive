import { Permissions, webMethod } from 'wix-web-module';
import { identity, memberSession, createOrder as create, orderStatus, retryPaidOrders } from 'backend/ncm-service';
export const getMemberSession = webMethod(Permissions.Anyone, memberSession);
export const getIdentity = webMethod(Permissions.SiteMember, identity);
export const createOrder = webMethod(Permissions.SiteMember, create);
export const getOrderStatus = webMethod(Permissions.SiteMember, orderStatus);
export const retryPurchases = webMethod(Permissions.Admin, retryPaidOrders);
