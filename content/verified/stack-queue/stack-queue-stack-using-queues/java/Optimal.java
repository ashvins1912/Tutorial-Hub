import java.io.*;
import java.util.*;

public class Optimal {
    static class MyStack {
        ArrayDeque<Integer> q = new ArrayDeque<>();

        void push(int x) {
            q.offer(x);
            for (int i = 0; i < q.size() - 1; i++) q.offer(q.poll());
        }

        int pop() { return q.isEmpty() ? -1 : q.poll(); }

        int top() { return q.isEmpty() ? -1 : q.peek(); }

        boolean empty() { return q.isEmpty(); }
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
            MyStack obj = new MyStack();
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "push": { obj.push(Integer.parseInt(t[1])); res.add("null"); break; }
                case "pop": { res.add(String.valueOf(obj.pop())); break; }
                case "top": { res.add(String.valueOf(obj.top())); break; }
                case "empty": { res.add(String.valueOf(obj.empty())); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
