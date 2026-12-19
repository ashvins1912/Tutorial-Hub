import java.io.*;
import java.util.*;

public class Optimal {
    static class MyQueue {
        Deque<Integer> inbox = new ArrayDeque<>();
        Deque<Integer> outbox = new ArrayDeque<>();

        void move() {
            if (outbox.isEmpty()) {
                while (!inbox.isEmpty()) outbox.push(inbox.pop());
            }
        }

        void push(int x) { inbox.push(x); }

        int pop() {
            if (empty()) return -1;
            move();
            return outbox.pop();
        }

        int peek() {
            if (empty()) return -1;
            move();
            return outbox.peek();
        }

        boolean empty() { return inbox.isEmpty() && outbox.isEmpty(); }
    }
    

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] els = line.split("\\|", -1);
            String[] c = els[0].split(" ");
            MyQueue obj = new MyQueue();
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "push": { obj.push(Integer.parseInt(t[1])); res.add("null"); break; }
                case "pop": { res.add(String.valueOf(obj.pop())); break; }
                case "peek": { res.add(String.valueOf(obj.peek())); break; }
                case "empty": { res.add(String.valueOf(obj.empty())); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
