import { useState, useCallback, useEffect } from "react";
import { BrowserProvider, Contract, type Signer } from "ethers";

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on: (event: string, callback: (...args: unknown[]) => void) => void;
      removeListener: (event: string, callback: (...args: unknown[]) => void) => void;
      isMetaMask?: boolean;
    };
  }
}

const MESSAGE_CONTRACT_ABI = [
  {
    "inputs": [{"internalType": "string", "name": "_message", "type": "string"}],
    "name": "leaveMessage",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "address", "name": "sender", "type": "address"},
      {"indexed": false, "internalType": "string", "name": "message", "type": "string"}
    ],
    "name": "NewMessage",
    "type": "event"
  }
];

const CONTRACT_ADDRESS = "0x4BdAAED5E5D192254192197bD03d82C6f8F370B5";

export const ARC_TESTNET = {
  chainId: 5042002,
  chainIdHex: "0x4CEF52",
  chainName: "Arc Testnet",
  nativeCurrency: {
    name: "USDC",
    symbol: "USDC",
    decimals: 18,
  },
  rpcUrls: ["https://rpc.testnet.arc.network"],
  blockExplorerUrls: ["https://testnet.arcscan.app"],
};

export type TransactionStatus = "idle" | "pending" | "success" | "error";

interface Web3State {
  address: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  chainId: number | null;
  provider: BrowserProvider | null;
  signer: Signer | null;
  error: string | null;
  txStatus: TransactionStatus;
  txHash: string | null;
}

export function useWeb3() {
  const [state, setState] = useState<Web3State>({
    address: null,
    isConnected: false,
    isConnecting: false,
    chainId: null,
    provider: null,
    signer: null,
    error: null,
    txStatus: "idle",
    txHash: null,
  });

  const hasMetaMask = typeof window !== "undefined" && !!window.ethereum;

  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      setState((prev) => ({
        ...prev,
        error: "MetaMask not installed. Please install MetaMask to continue.",
      }));
      return;
    }

    setState((prev) => ({ ...prev, isConnecting: true, error: null }));

    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = (await window.ethereum.request({
        method: "eth_requestAccounts",
      })) as string[];

      if (accounts.length === 0) {
        throw new Error("No accounts found");
      }

      const signer = await provider.getSigner();
      const network = await provider.getNetwork();

      localStorage.setItem("walletConnected", "true");
      
      setState({
        address: accounts[0],
        isConnected: true,
        isConnecting: false,
        chainId: Number(network.chainId),
        provider,
        signer,
        error: null,
        txStatus: "idle",
        txHash: null,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to connect wallet";
      setState((prev) => ({
        ...prev,
        isConnecting: false,
        error: errorMessage,
      }));
    }
  }, []);

  const disconnectWallet = useCallback(() => {
    localStorage.removeItem("walletConnected");
    
    setState({
      address: null,
      isConnected: false,
      isConnecting: false,
      chainId: null,
      provider: null,
      signer: null,
      error: null,
      txStatus: "idle",
      txHash: null,
    });
  }, []);

  const sendMessage = useCallback(
    async (message: string) => {
      if (!state.signer) {
        setState((prev) => ({
          ...prev,
          error: "Wallet not connected",
        }));
        return;
      }

      setState((prev) => ({
        ...prev,
        txStatus: "pending",
        txHash: null,
        error: null,
      }));

      try {
        const contract = new Contract(
          CONTRACT_ADDRESS,
          MESSAGE_CONTRACT_ABI,
          state.signer
        );

        const tx = await contract.leaveMessage(message);
        
        setState((prev) => ({
          ...prev,
          txHash: tx.hash,
        }));

        await tx.wait();

        setState((prev) => ({
          ...prev,
          txStatus: "success",
        }));
      } catch (err: any) {
        let errorMessage = "Transaction failed";
        
        if (err?.code === "ACTION_REJECTED" || err?.code === 4001 || 
            err?.message?.includes("user rejected") || err?.message?.includes("User rejected")) {
          errorMessage = "Transaction Cancelled";
        } else if (err?.code === "CALL_EXCEPTION" || 
                   err?.message?.includes("0x28a8a905") || 
                   err?.data === "0x28a8a905") {
          errorMessage = "You have reached the limit of 5 messages per wallet";
        } else if (err instanceof Error) {
          errorMessage = err.message;
        }
        
        setState((prev) => ({
          ...prev,
          txStatus: "error",
          error: errorMessage,
        }));
      }
    },
    [state.signer]
  );

  const resetTxStatus = useCallback(() => {
    setState((prev) => ({
      ...prev,
      txStatus: "idle",
      txHash: null,
      error: null,
    }));
  }, []);

  // Auto-reconnect on page load if previously connected
  useEffect(() => {
    const autoReconnect = async () => {
      if (!window.ethereum) return;
      
      const wasConnected = localStorage.getItem("walletConnected") === "true";
      if (!wasConnected) return;
      
      try {
        const accounts = await window.ethereum.request({
          method: "eth_accounts",
        }) as string[];
        
        if (accounts.length > 0) {
          const provider = new BrowserProvider(window.ethereum);
          const signer = await provider.getSigner();
          const network = await provider.getNetwork();
          
          setState({
            address: accounts[0],
            isConnected: true,
            isConnecting: false,
            chainId: Number(network.chainId),
            provider,
            signer,
            error: null,
            txStatus: "idle",
            txHash: null,
          });
        }
      } catch (err) {
        console.error("Auto-reconnect failed:", err);
        localStorage.removeItem("walletConnected");
      }
    };
    
    autoReconnect();
  }, []);

  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts: unknown) => {
      const accountList = accounts as string[];
      if (accountList.length === 0) {
        disconnectWallet();
      } else if (state.isConnected) {
        setState((prev) => ({
          ...prev,
          address: accountList[0],
        }));
      }
    };

    const handleChainChanged = () => {
      window.location.reload();
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    return () => {
      window.ethereum?.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum?.removeListener("chainChanged", handleChainChanged);
    };
  }, [state.isConnected, disconnectWallet]);

  return {
    ...state,
    hasMetaMask,
    connectWallet,
    disconnectWallet,
    sendMessage,
    resetTxStatus,
    contractAddress: CONTRACT_ADDRESS,
  };
}

export function getNetworkName(chainId: number | null): string {
  if (!chainId) return "Unknown";
  
  const networks: Record<number, string> = {
    1: "Ethereum Mainnet",
    5: "Goerli Testnet",
    11155111: "Sepolia Testnet",
    137: "Polygon Mainnet",
    80001: "Mumbai Testnet",
    56: "BSC Mainnet",
    97: "BSC Testnet",
    5042002: "Arc Testnet",
  };

  return networks[chainId] || `Chain ID: ${chainId}`;
}

export async function addArcNetwork(): Promise<boolean> {
  if (!window.ethereum) {
    alert("Por favor, instale uma wallet como MetaMask ou Rabby para continuar.");
    return false;
  }
  
  try {
    await window.ethereum.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: ARC_TESTNET.chainIdHex,
          chainName: ARC_TESTNET.chainName,
          nativeCurrency: ARC_TESTNET.nativeCurrency,
          rpcUrls: ARC_TESTNET.rpcUrls,
          blockExplorerUrls: ARC_TESTNET.blockExplorerUrls,
        },
      ],
    });
    return true;
  } catch (error) {
    console.error("Failed to add ARC network:", error);
    return false;
  }
}

export async function switchToArcNetwork(): Promise<boolean> {
  if (!window.ethereum) {
    alert("Por favor, instale uma wallet como MetaMask ou Rabby para continuar.");
    return false;
  }
  
  try {
    await window.ethereum.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: ARC_TESTNET.chainIdHex,
          chainName: ARC_TESTNET.chainName,
          nativeCurrency: ARC_TESTNET.nativeCurrency,
          rpcUrls: ARC_TESTNET.rpcUrls,
          blockExplorerUrls: ARC_TESTNET.blockExplorerUrls,
        },
      ],
    });
    return true;
  } catch (error) {
    console.error("Failed to add/switch to ARC network:", error);
    return false;
  }
}

export function truncateAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function getExplorerUrl(chainId: number | null, txHash: string): string {
  if (!chainId) return "#";
  
  const explorers: Record<number, string> = {
    1: "https://etherscan.io/tx/",
    5: "https://goerli.etherscan.io/tx/",
    11155111: "https://sepolia.etherscan.io/tx/",
    137: "https://polygonscan.com/tx/",
    80001: "https://mumbai.polygonscan.com/tx/",
    5042002: "https://testnet.arcscan.app/tx/",
  };

  const baseUrl = explorers[chainId] || "https://etherscan.io/tx/";
  return `${baseUrl}${txHash}`;
}
