/* eslint-disable tailwindcss/no-custom-classname */
/* eslint-disable tailwindcss/classnames-order */

import { useEffect, useState } from 'react'
import { ethers } from 'ethers'
import todoList from '../contract/TodoList.json'

const SEPOLIA_CHAIN_ID = 11155111

// Replace this with your contract address after deploying on Remix
const contractAddress = '0x8f02E0C53Ac8503859477CE92873285e5d0A042A'
const abi = todoList.abi

interface Task {
  id: number
  content: string
  completed: boolean
}

function App() {
  const [currentAccount, setCurrentAccount] = useState<string | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [newTask, setNewTask] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('')

  const checkWalletIsConnected = async () => {
    const { ethereum } = window as any
    if (!ethereum) return
    const accounts = await ethereum.request({ method: 'eth_accounts' })
    if (accounts.length !== 0) {
      setCurrentAccount(accounts[0])
    }
  }

  const connectWallet = async () => {
    const { ethereum } = window as any
    if (!ethereum) {
      alert('Please install MetaMask!')
      return
    }
    try {
      const accounts = await ethereum.request({ method: 'eth_requestAccounts' })
      setCurrentAccount(accounts[0])
    } catch (err) {
      console.log(err)
    }
  }

  const checkNetwork = async (provider: ethers.providers.Web3Provider) => {
    const network = await provider.getNetwork()
    if (network.chainId !== SEPOLIA_CHAIN_ID) {
      alert('Please switch to the Sepolia test network in MetaMask!')
      return false
    }
    return true
  }

  const loadTasks = async () => {
    try {
      const { ethereum } = window as any
      if (!ethereum || !currentAccount) return
      const provider = new ethers.providers.Web3Provider(ethereum)
      const onCorrectNetwork = await checkNetwork(provider)
      if (!onCorrectNetwork) return

      const contract = new ethers.Contract(contractAddress, abi, provider)
      const count = await contract.taskCount()
      const loadedTasks: Task[] = []

      for (let i = 1; i <= count.toNumber(); i++) {
        const task = await contract.getTask(i)
        loadedTasks.push({
          id: task[0].toNumber(),
          content: task[1],
          completed: task[2],
        })
      }

      setTasks(loadedTasks)
    } catch (err) {
      console.error('Error loading tasks:', err)
    }
  }

  const addTask = async () => {
    if (!newTask.trim()) return
    try {
      setLoading(true)
      setStatus('Adding task to blockchain...')
      const { ethereum } = window as any
      const provider = new ethers.providers.Web3Provider(ethereum)
      const onCorrectNetwork = await checkNetwork(provider)
      if (!onCorrectNetwork) {
        setLoading(false)
        setStatus('')
        return
      }
      const signer = provider.getSigner()
      const contract = new ethers.Contract(contractAddress, abi, signer)
      const tx = await contract.addTask(newTask)
      setStatus('Waiting for confirmation...')
      await tx.wait()
      setNewTask('')
      setStatus('Task added!')
      await loadTasks()
    } catch (err) {
      console.error(err)
      setStatus('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
      setTimeout(() => setStatus(''), 3000)
    }
  }

  const completeTask = async (taskId: number) => {
    try {
      setLoading(true)
      setStatus('Marking task as complete...')
      const { ethereum } = window as any
      const provider = new ethers.providers.Web3Provider(ethereum)
      const onCorrectNetwork = await checkNetwork(provider)
      if (!onCorrectNetwork) {
        setLoading(false)
        setStatus('')
        return
      }
      const signer = provider.getSigner()
      const contract = new ethers.Contract(contractAddress, abi, signer)
      const tx = await contract.completeTask(taskId)
      setStatus('Waiting for confirmation...')
      await tx.wait()
      setStatus('Task completed!')
      await loadTasks()
    } catch (err) {
      console.error(err)
      setStatus('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
      setTimeout(() => setStatus(''), 3000)
    }
  }

  useEffect(() => {
    checkWalletIsConnected()
  }, [])

  useEffect(() => {
    if (currentAccount) {
      loadTasks()
    }
  }, [currentAccount])

  const pendingTasks = tasks.filter((t) => !t.completed)
  const completedTasks = tasks.filter((t) => t.completed)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto py-16 px-4">

        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-900">My Tasks</h1>
          <p className="text-gray-500 mt-1">Saved permanently on the Sepolia blockchain</p>
        </div>

        {!currentAccount ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center">
            <p className="text-gray-500 mb-6">Connect your wallet to view and manage your tasks</p>
            <button
              onClick={connectWallet}
              className="bg-gray-900 text-white px-6 py-3 rounded-xl font-medium hover:bg-gray-700 transition"
            >
              Connect Wallet
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-400"></div>
              <span className="text-sm text-gray-500">
                {currentAccount.slice(0, 6)}...{currentAccount.slice(-4)}
              </span>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addTask()}
                  placeholder="What needs to be done?"
                  disabled={loading}
                  className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
                />
                <button
                  onClick={addTask}
                  disabled={loading || !newTask.trim()}
                  className="bg-gray-900 text-white px-5 py-3 rounded-xl text-sm font-medium hover:bg-gray-700 transition disabled:opacity-40"
                >
                  Add
                </button>
              </div>
              {status && (
                <p className="text-sm text-gray-500 mt-3">{status}</p>
              )}
            </div>

            {pendingTasks.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
                <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                  To do ({pendingTasks.length})
                </h2>
                <ul className="space-y-3">
                  {pendingTasks.map((task) => (
                    <li key={task.id} className="flex items-center gap-3">
                      <button
                        onClick={() => completeTask(task.id)}
                        disabled={loading}
                        className="w-5 h-5 rounded-full border-2 border-gray-300 hover:border-gray-900 flex-shrink-0 transition disabled:opacity-40"
                      />
                      <span className="text-gray-800 text-sm">{task.content}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {completedTasks.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                  Completed ({completedTasks.length})
                </h2>
                <ul className="space-y-3">
                  {completedTasks.map((task) => (
                    <li key={task.id} className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full bg-gray-200 flex-shrink-0 flex items-center justify-center">
                        <svg className="w-3 h-3 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="text-gray-400 text-sm line-through">{task.content}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {tasks.length === 0 && (
              <div className="text-center py-12 text-gray-400 text-sm">
                No tasks yet. Add one above to get started.
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default App
