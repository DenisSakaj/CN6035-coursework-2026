// SPDX-License-Identifier: GPL-3.0
pragma solidity ^0.8.7;

contract TodoList {
    struct Task {
        uint256 id;
        string content;
        bool completed;
    }

    uint256 public taskCount = 0;
    mapping(uint256 => Task) public tasks;

    event TaskCreated(uint256 id, string content);
    event TaskCompleted(uint256 id);

    function addTask(string memory _content) public {
        taskCount++;
        tasks[taskCount] = Task(taskCount, _content, false);
        emit TaskCreated(taskCount, _content);
    }

    function completeTask(uint256 _taskId) public {
        Task storage task = tasks[_taskId];
        require(!task.completed, "Task already completed");
        task.completed = true;
        emit TaskCompleted(_taskId);
    }

    function getTask(uint256 _taskId) public view returns (uint256, string memory, bool) {
        Task memory task = tasks[_taskId];
        return (task.id, task.content, task.completed);
    }
}
