import chainStorageUtils from '../utils/storage';
import { file2Txt } from '../../web-sdk/glue';
import { accountSign } from '../utils/utils';
import { getNowSeconds, sendMessageToContentScript } from '../utils/tools';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
export const useGetAccountSignature = (request) => {
  const navigate = useNavigate();
  useEffect(() => {
    if (request?.operation === 'getAccountSignature') {
      (async function () {
        console.log('getConnectAccounts start');
        const { accountAddress, chainId } = request;
        const { hexContent } = request.body;
        let info;
        try {
          const accounts = (await chainStorageUtils.getChainAccounts(chainId)) || [];
          const account = accounts.find((ele) => ele.address === accountAddress);
          if (!account) {
            throw new Error(`Could not find account ${accountAddress}`);
          }
          const userPublicKeyFile = await chainStorageUtils.getUploadFile(account.userPublicKeyFile);
          const pubKey = await file2Txt(userPublicKeyFile);
          const hexSign = await accountSign({ account, hexStr: hexContent, resCode: 'hex' });
          console.log('getAccountSignature success', hexSign);
          info = { status: 'success', hexSign, pubKey };
        } catch (error) {
          console.log('getAccountSignature error', error);
          info = { status: 'error', detail: error.message };
        }
        sendMessageToContentScript({
          operation: request.operation,
          ticket: request.ticket,
          data: {
            status: 'done',
            timestamp: getNowSeconds(),
            info,
          },
        });
        navigate('/');
      })();
    }
  }, [request]);
};
